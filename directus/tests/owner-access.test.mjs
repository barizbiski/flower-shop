// What the shop owner can and can't do in Directus (spec cms-setup, AC3).
// Runs against the local Directus: `docker compose up -d`, then `npm run cms:test`.
// Applies the access rules and the dev seed first (both idempotent), then uses a throwaway Owner user,
// created by the admin before the tests and deleted after.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { DIRECTUS_URL, client, connect, query } from '../scripts/client.mjs';

const EMAIL = 'owner-test@example.com';
const PASSWORD = 'owner-test-password-local';
const SLUG = 'owner-test-bouquet';

let admin;
let owner;
let ownerUserId;

async function status(promise) {
  try {
    await promise;
    return 200;
  } catch (error) {
    return error.status;
  }
}

async function removeTestData() {
  const bouquets = await admin.get(`/items/bouquets${query({ 'filter[slug][_eq]': SLUG })}`);
  if (bouquets.length) await admin.delete('/items/bouquets', bouquets.map((b) => b.id));
  const users = await admin.get(`/users${query({ 'filter[email][_eq]': EMAIL })}`);
  if (users.length) await admin.delete('/users', users.map((u) => u.id));
}

before(async () => {
  for (const script of ['access.mjs', 'seed.mjs']) {
    execFileSync(process.execPath, [fileURLToPath(new URL(`../scripts/${script}`, import.meta.url))], { stdio: 'ignore' });
  }
  admin = await connect();
  await removeTestData();
  const [role] = await admin.get(`/roles${query({ 'filter[name][_eq]': 'Owner' })}`);
  assert.ok(role, 'Owner role is missing — run `npm run cms:access`.');
  ownerUserId = (await admin.post('/users', { email: EMAIL, password: PASSWORD, role: role.id })).id;

  const res = await fetch(`${DIRECTUS_URL}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  assert.ok(res.ok, 'Owner test user could not sign in');
  owner = client((await res.json()).data.access_token);
});

after(async () => {
  if (admin) await removeTestData();
});

describe('owner manages the catalog', () => {
  test('creates, updates and deletes a bouquet with contents, colors and occasions', async () => {
    const [color] = await owner.get('/items/colors?limit=1');
    const [occasion] = await owner.get('/items/occasions?limit=1');
    const created = await owner.post('/items/bouquets', {
      name: 'Owner test',
      slug: SLUG,
      price: '99.90',
      stock: 2,
      colors: [{ colors_id: color.id }],
      occasions: [{ occasions_id: occasion.id }],
      contents: [{ flower_name: 'Rose', quantity: 3 }],
    });
    assert.equal(created.status, 'draft', 'new bouquets start as draft');

    const updated = await owner.patch(`/items/bouquets/${created.id}`, { stock: 0, status: 'published' });
    assert.equal(updated.stock, 0);

    assert.equal(await status(owner.delete(`/items/bouquets/${created.id}`)), 200);
  });

  test('rejects invalid price, stock and quantity', async () => {
    assert.equal(await status(owner.post('/items/bouquets', { name: 'Bad', slug: `${SLUG}-bad`, price: '0' })), 400);
    assert.equal(await status(owner.post('/items/bouquets', { name: 'Bad', slug: `${SLUG}-bad`, price: '10.00', stock: -1 })), 400);
    assert.equal(
      await status(owner.post('/items/bouquets', { name: 'Bad', slug: `${SLUG}-bad`, price: '10.00', contents: [{ flower_name: 'Rose', quantity: 0 }] })),
      400,
    );
  });

  test('manages colors and occasions', async () => {
    const color = await owner.post('/items/colors', { name: 'Owner test', slug: 'owner-test', hex: '#123456' });
    assert.equal(await status(owner.delete(`/items/colors/${color.id}`)), 200);
    const occasion = await owner.post('/items/occasions', { name: 'Owner test', slug: 'owner-test' });
    assert.equal(await status(owner.delete(`/items/occasions/${occasion.id}`)), 200);
  });

  test('can upload images', async () => {
    const form = new FormData();
    // 1×1 transparent PNG
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
    form.append('file', new Blob([png], { type: 'image/png' }), 'owner-test.png');
    const token = await fetch(`${DIRECTUS_URL}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    }).then(async (r) => (await r.json()).data.access_token);
    const res = await fetch(`${DIRECTUS_URL}/files`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: form });
    assert.equal(res.status, 200);
    const { data } = await res.json();
    await owner.delete(`/files/${data.id}`);
  });
});

describe('owner cannot administer Directus', () => {
  test('cannot change the schema', async () => {
    assert.equal(await status(owner.post('/collections', { collection: 'owner_test', schema: {} })), 403);
    assert.equal(await status(owner.post('/fields/bouquets', { field: 'owner_test', type: 'string' })), 403);
  });

  test('cannot manage roles, policies, permissions or settings', async () => {
    assert.equal(await status(owner.post('/roles', { name: 'Owner test' })), 403);
    assert.equal(await status(owner.post('/policies', { name: 'Owner test' })), 403);
    assert.equal(await status(owner.post('/permissions', { collection: 'bouquets', action: 'read' })), 403);
    assert.equal(await status(owner.patch('/settings', { project_name: 'Owner test' })), 403);
  });

  test('cannot create users or change another user', async () => {
    assert.equal(await status(owner.post('/users', { email: 'x@example.com', password: 'x-password-local' })), 403);
    const [adminUser] = await admin.get(`/users${query({ 'filter[id][_neq]': ownerUserId, limit: '1' })}`);
    assert.equal(await status(owner.patch(`/users/${adminUser.id}`, { first_name: 'Changed' })), 403);
  });
});
