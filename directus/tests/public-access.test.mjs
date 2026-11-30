// What an unauthenticated visitor can and can't do in Directus (spec cms-setup, AC4).
// Runs against the local Directus: `docker compose up -d`, then `npm run cms:test`.
// Before the tests it applies the access rules and the dev seed (both idempotent).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { DIRECTUS_URL, client } from '../scripts/client.mjs';

const visitor = client(null);
const BOUQUET_FIELDS = ['id', 'slug', 'name', 'description', 'price', 'stock', 'cover_image', 'gallery', 'colors', 'occasions', 'contents', 'sort'];

async function status(promise) {
  try {
    await promise;
    return 200;
  } catch (error) {
    return error.status;
  }
}

before(async () => {
  const health = await fetch(`${DIRECTUS_URL}/server/health`).catch(() => null);
  assert.ok(health?.ok, `Directus is not reachable at ${DIRECTUS_URL} — run \`docker compose up -d\` first.`);
  for (const script of ['access.mjs', 'seed.mjs']) {
    execFileSync(process.execPath, [fileURLToPath(new URL(`../scripts/${script}`, import.meta.url))], { stdio: 'ignore' });
  }
});

describe('public bouquets', () => {
  test('lists published bouquets only', async () => {
    const bouquets = await visitor.get('/items/bouquets?fields=slug&limit=-1');
    const slugs = bouquets.map((b) => b.slug);
    assert.ok(slugs.includes('velvet-rose'));
    assert.ok(!slugs.includes('spring-draft'), 'draft bouquet must not be visible');
  });

  test('a draft bouquet cannot be fetched by slug', async () => {
    const bouquets = await visitor.get('/items/bouquets?filter[slug][_eq]=spring-draft');
    assert.deepEqual(bouquets, []);
  });

  test('returns only allow-listed fields, including stock', async () => {
    const [bouquet] = await visitor.get('/items/bouquets?fields=*&filter[slug][_eq]=sky-blue');
    assert.deepEqual(Object.keys(bouquet).sort(), [...BOUQUET_FIELDS].sort());
    assert.equal(bouquet.stock, 0);
  });

  test('cannot read the status field', async () => {
    assert.equal(await status(visitor.get('/items/bouquets?fields=status')), 403);
  });

  test('reads related colors, occasions and contents of a published bouquet', async () => {
    const [bouquet] = await visitor.get(
      '/items/bouquets?filter[slug][_eq]=happy-mix&fields=colors.colors_id.slug,occasions.occasions_id.slug,contents.flower_name,contents.quantity',
    );
    assert.deepEqual(bouquet.colors.map((c) => c.colors_id.slug).sort(), ['bright', 'pastel', 'warm']);
    assert.deepEqual(bouquet.occasions.map((o) => o.occasions_id.slug).sort(), ['birthday', 'just', 'other']);
    assert.equal(bouquet.contents.length, 4);
  });

  test('cannot read the contents of a draft bouquet', async () => {
    const contents = await visitor.get('/items/bouquet_contents?filter[bouquet][slug][_eq]=spring-draft');
    assert.deepEqual(contents, []);
  });
});

describe('public reference data', () => {
  test('reads colors and occasions', async () => {
    assert.ok((await visitor.get('/items/colors')).length >= 4);
    assert.ok((await visitor.get('/items/occasions')).length >= 4);
  });
});

describe('public writes are rejected', () => {
  test('cannot create, update or delete bouquets', async () => {
    assert.equal(await status(visitor.post('/items/bouquets', { name: 'X', slug: 'x', price: '1.00' })), 403);
    assert.equal(await status(visitor.patch('/items/bouquets/1', { price: '1.00' })), 403);
    assert.equal(await status(visitor.delete('/items/bouquets/1')), 403);
  });

  test('cannot create colors, occasions or contents', async () => {
    assert.equal(await status(visitor.post('/items/colors', { name: 'X', slug: 'x' })), 403);
    assert.equal(await status(visitor.post('/items/occasions', { name: 'X', slug: 'x' })), 403);
    assert.equal(await status(visitor.post('/items/bouquet_contents', { bouquet: 1, flower_name: 'X', quantity: 1 })), 403);
  });
});

describe('Directus system data stays private', () => {
  test('cannot list users, roles or permissions', async () => {
    assert.equal(await status(visitor.get('/users')), 403);
    assert.equal(await status(visitor.get('/roles')), 403);
    assert.equal(await status(visitor.get('/permissions')), 403);
  });
});
