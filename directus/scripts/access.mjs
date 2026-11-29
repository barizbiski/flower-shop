// Sets up catalog access in Directus: the Owner role and the Public (unauthenticated) permissions.
// Idempotent — re-running replaces the catalog permissions of both policies with the ones below.
// Roles and permissions are data, not schema, so the schema snapshot doesn't carry them.
//
// Run: npm run cms:access
import { CATALOG_COLLECTIONS, connect, query } from './client.mjs';

const PUBLISHED = { status: { _eq: 'published' } };
const OF_PUBLISHED_BOUQUET = (field) => ({ [field]: { status: { _eq: 'published' } } });

/** What an unauthenticated visitor may read. Everything else, and every write, is denied. */
const PUBLIC_READ = [
  {
    collection: 'bouquets',
    permissions: PUBLISHED,
    fields: ['id', 'slug', 'name', 'description', 'price', 'stock', 'cover_image', 'gallery', 'colors', 'occasions', 'contents', 'sort'],
  },
  { collection: 'bouquet_contents', permissions: OF_PUBLISHED_BOUQUET('bouquet'), fields: ['id', 'bouquet', 'flower_name', 'quantity', 'sort'] },
  { collection: 'bouquets_colors', permissions: OF_PUBLISHED_BOUQUET('bouquets_id'), fields: ['id', 'bouquets_id', 'colors_id'] },
  { collection: 'bouquets_occasions', permissions: OF_PUBLISHED_BOUQUET('bouquets_id'), fields: ['id', 'bouquets_id', 'occasions_id'] },
  { collection: 'bouquets_files', permissions: OF_PUBLISHED_BOUQUET('bouquets_id'), fields: ['id', 'bouquets_id', 'directus_files_id'] },
  { collection: 'colors', permissions: {}, fields: ['id', 'name', 'slug', 'hex'] },
  { collection: 'occasions', permissions: {}, fields: ['id', 'name', 'slug'] },
  // Only the owner uploads files and every upload is a catalog image, so files are readable by id
  // (needed for /assets/<id>), limited to display metadata.
  { collection: 'directus_files', permissions: {}, fields: ['id', 'title', 'description', 'type', 'width', 'height', 'filename_download'] },
];

/** The owner manages catalog content and images; no schema, settings, roles or users. */
const OWNER_CRUD = [...CATALOG_COLLECTIONS, 'directus_files'];
const OWNER_READ_ONLY = ['directus_folders'];

const OWNER_ROLE = 'Owner';
const OWNER_POLICY = 'Catalog owner';

const api = await connect();

async function findOne(collection, filter) {
  const [item] = await api.get(`/${collection}${query({ filter: JSON.stringify(filter), limit: '1' })}`);
  return item ?? null;
}

async function replacePermissions(policyId, collections, rows) {
  const existing = await api.get(
    `/permissions${query({ filter: JSON.stringify({ policy: { _eq: policyId }, collection: { _in: collections } }), limit: '-1', fields: 'id' })}`,
  );
  if (existing.length) await api.delete('/permissions', existing.map((p) => p.id));
  if (rows.length) await api.post('/permissions', rows.map((row) => ({ policy: policyId, ...row })));
}

// --- Owner role ---
let policy = await findOne('policies', { name: { _eq: OWNER_POLICY } });
if (!policy) {
  policy = await api.post('/policies', {
    name: OWNER_POLICY,
    icon: 'local_florist',
    description: 'Manage bouquets, colors, occasions, contents and images.',
    admin_access: false,
    app_access: true,
  });
}
let role = await findOne('roles', { name: { _eq: OWNER_ROLE } });
if (!role) {
  role = await api.post('/roles', { name: OWNER_ROLE, icon: 'local_florist', description: 'Shop owner — manages the catalog.' });
}
const linked = await findOne('access', { role: { _eq: role.id }, policy: { _eq: policy.id } });
if (!linked) await api.post('/access', { role: role.id, policy: policy.id });

const ownerRows = [
  ...OWNER_CRUD.flatMap((collection) =>
    ['create', 'read', 'update', 'delete'].map((action) => ({ collection, action, fields: ['*'], permissions: {}, validation: {} })),
  ),
  ...OWNER_READ_ONLY.map((collection) => ({ collection, action: 'read', fields: ['*'], permissions: {} })),
];
await replacePermissions(policy.id, [...OWNER_CRUD, ...OWNER_READ_ONLY], ownerRows);
console.log(`Owner: role "${OWNER_ROLE}" with policy "${OWNER_POLICY}" (${ownerRows.length} permissions)`);

// --- Public ---
// The built-in public policy is the one attached to neither a role nor a user.
const publicAccess = await findOne('access', { role: { _null: true }, user: { _null: true } });
if (!publicAccess) throw new Error('Could not find the Directus public policy.');
const publicPolicy = typeof publicAccess.policy === 'object' ? publicAccess.policy.id : publicAccess.policy;
await replacePermissions(
  publicPolicy,
  [...CATALOG_COLLECTIONS, 'directus_files'],
  PUBLIC_READ.map((row) => ({ action: 'read', ...row })),
);
console.log(`Public: read-only on ${PUBLIC_READ.map((r) => r.collection).join(', ')}`);
