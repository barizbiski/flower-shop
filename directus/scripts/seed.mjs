// Dev-only sample catalog: a few colors, occasions and bouquets (one draft, one sold out).
// Idempotent — items are matched by slug and skipped if they already exist. Not for production data.
//
// Run: npm run cms:seed
import { connect, query } from './client.mjs';

const COLORS = [
  { name: 'Red', slug: 'red', hex: '#C0392B' },
  { name: 'Pink', slug: 'pink', hex: '#F5A3B7' },
  { name: 'White', slug: 'white', hex: '#FAFAF5' },
  { name: 'Yellow', slug: 'yellow', hex: '#F4D03F' },
];

const OCCASIONS = [
  { name: 'Birthday', slug: 'birthday' },
  { name: 'Romance & anniversary', slug: 'romance' },
  { name: 'New baby', slug: 'new-baby' },
  { name: 'Thank you', slug: 'thank-you' },
];

const BOUQUETS = [
  {
    slug: 'classic-red-roses', name: 'Classic Red Roses', status: 'published', price: '240.00', stock: 8,
    description: 'Twelve long-stem red roses with eucalyptus.',
    colors: ['red'], occasions: ['romance'],
    contents: [{ flower_name: 'Red rose', quantity: 12 }, { flower_name: 'Eucalyptus', quantity: 4 }],
  },
  {
    slug: 'pink-birthday-mix', name: 'Pink Birthday Mix', status: 'published', price: '180.00', stock: 5,
    description: 'Pink peonies, spray roses and lisianthus.',
    colors: ['pink'], occasions: ['birthday', 'thank-you'],
    contents: [{ flower_name: 'Peony', quantity: 5 }, { flower_name: 'Spray rose', quantity: 6 }, { flower_name: 'Lisianthus', quantity: 4 }],
  },
  {
    slug: 'white-welcome', name: 'White Welcome', status: 'published', price: '150.00', stock: 0,
    description: 'Soft white tulips and baby\'s breath. Sold out sample.',
    colors: ['white'], occasions: ['new-baby'],
    contents: [{ flower_name: 'White tulip', quantity: 10 }, { flower_name: "Baby's breath", quantity: 3 }],
  },
  {
    slug: 'sunny-thanks', name: 'Sunny Thanks', status: 'published', price: '120.00', stock: 12,
    description: 'Sunflowers and yellow chrysanthemums.',
    colors: ['yellow'], occasions: ['thank-you', 'birthday'],
    contents: [{ flower_name: 'Sunflower', quantity: 5 }, { flower_name: 'Chrysanthemum', quantity: 6 }],
  },
  {
    slug: 'spring-draft', name: 'Spring Draft', status: 'draft', price: '200.00', stock: 3,
    description: 'Unpublished sample — must not appear on the site.',
    colors: ['pink', 'white'], occasions: ['birthday'],
    contents: [{ flower_name: 'Ranunculus', quantity: 8 }],
  },
];

const api = await connect();

async function upsertBySlug(collection, item) {
  const [existing] = await api.get(`/items/${collection}${query({ 'filter[slug][_eq]': item.slug, limit: '1' })}`);
  if (existing) return { id: existing.id, created: false };
  const created = await api.post(`/items/${collection}`, item);
  return { id: created.id, created: true };
}

const colorIds = {};
for (const color of COLORS) colorIds[color.slug] = (await upsertBySlug('colors', color)).id;
const occasionIds = {};
for (const occasion of OCCASIONS) occasionIds[occasion.slug] = (await upsertBySlug('occasions', occasion)).id;

let created = 0;
for (const { colors, occasions, contents, ...bouquet } of BOUQUETS) {
  const result = await upsertBySlug('bouquets', {
    ...bouquet,
    colors: colors.map((slug) => ({ colors_id: colorIds[slug] })),
    occasions: occasions.map((slug) => ({ occasions_id: occasionIds[slug] })),
    contents,
  });
  if (result.created) created += 1;
}

console.log(`Seeded ${COLORS.length} colors, ${OCCASIONS.length} occasions, ${BOUQUETS.length} bouquets (${created} new).`);
