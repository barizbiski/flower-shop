// Dev-only sample catalog: the 18 bouquets, colors and occasions of the "Flower by Event" demo canvas
// (https://claude.ai/artifact/PdKd3SZELharkGgtHa5MwM), plus one hidden draft. One bouquet is sold out.
// Idempotent — items are matched by slug and skipped if they already exist. Not for production data.
// Their photos live in directus/images/<slug>/ and are loaded with `npm run cms:images`.
//
// Run: npm run cms:seed
import { connect, query } from './client.mjs';

// Demo palettes ("Surprise me" is a questionnaire answer, not a bouquet color). The swatch is the
// palette's main tone; white uses its green so the swatch stays visible on a white page.
const COLORS = [
  { name: 'Soft pastels', slug: 'pastel', hex: '#F6C6D3' },
  { name: 'Whites & greens', slug: 'white', hex: '#8FB08A' },
  { name: 'Romantic reds', slug: 'red', hex: '#B3122E' },
  { name: 'Bright & cheerful', slug: 'bright', hex: '#F7C21B' },
  { name: 'Sunset peach', slug: 'warm', hex: '#F6A57A' },
  { name: 'Lilac & blue', slug: 'purple', hex: '#9C83D1' },
];

const OCCASIONS = [
  { name: 'Birthday', slug: 'birthday' },
  { name: 'Romantic / Anniversary', slug: 'romantic' },
  { name: 'Wedding / Engagement', slug: 'wedding' },
  { name: 'Funeral', slug: 'funeral' },
  { name: 'Sympathy / Condolence', slug: 'sympathy' },
  { name: 'New Baby', slug: 'baby' },
  { name: 'Thank You', slug: 'thanks' },
  { name: 'Just Because', slug: 'just' },
  { name: 'Other occasion', slug: 'other' },
];

// Stems per flower line by bouquet size (the demo lists flowers, not counts).
const STEMS_PER_LINE = { Petite: 3, Classic: 5, Grand: 7, Luxe: 9 };

/** Demo bouquet → seed item. `stems` is the demo's comma-separated flower list. */
function demo({ slug, name, price, size, description, colors, occasions, stems, stock = 10 }) {
  return {
    slug, name, description, colors, occasions, stock,
    status: 'published',
    price: price.toFixed(2),
    contents: stems.split(', ').map((flower) => ({
      flower_name: flower[0].toUpperCase() + flower.slice(1),
      quantity: STEMS_PER_LINE[size],
    })),
  };
}

const BOUQUETS = [
  demo({
    slug: 'ivory-vow', name: 'Ivory Vow', price: 389, size: 'Grand',
    description: 'White roses and lisianthus with airy gypsophila, finished with a satin bow.',
    colors: ['white'], occasions: ['wedding'],
    stems: 'White roses, white lisianthus, gypsophila, eucalyptus',
  }),
  demo({
    slug: 'garden-lily', name: 'Garden Lily', price: 329, size: 'Grand',
    description: 'Fragrant white lilies with lilac lisianthus and fresh garden greens.',
    colors: ['white', 'purple'], occasions: ['wedding', 'other'],
    stems: 'White lilies, lilac lisianthus, white stock, green bells, greenery',
  }),
  demo({
    slug: 'cloud-nine', name: 'Cloud Nine', price: 449, size: 'Luxe',
    description: 'A lush cloud of white roses and hydrangea — made for big moments.',
    colors: ['white'], occasions: ['wedding', 'romantic'],
    stems: 'White roses, white hydrangea, wax flower, greenery',
  }),
  demo({
    slug: 'gentle-iris', name: 'Gentle Iris', price: 259, size: 'Classic',
    description: 'Purple iris and lisianthus with white blooms — calm and dignified.',
    colors: ['purple', 'white'], occasions: ['funeral', 'sympathy'],
    stems: 'Purple iris, purple and white lisianthus, white carnations, greenery',
  }),
  demo({
    slug: 'peaceful-light', name: 'Peaceful Light', price: 289, size: 'Grand',
    description: 'White lilies and gerberas to express respect and peace.',
    colors: ['white'], occasions: ['funeral', 'sympathy'],
    stems: 'White lilies, white gerberas, white carnations, fir greenery',
  }),
  demo({
    slug: 'in-remembrance', name: 'In Remembrance', price: 179, size: 'Petite',
    description: 'Deep burgundy and violet tones with white gerberas — a quiet tribute.',
    colors: ['purple', 'white'], occasions: ['funeral', 'sympathy'],
    stems: 'Burgundy and purple lisianthus, white gerberas, greenery',
  }),
  demo({
    slug: 'sunshine-party', name: 'Sunshine Party', price: 229, size: 'Classic',
    description: 'Sunflowers, orange roses and yellow gerberas — pure birthday sunshine.',
    colors: ['bright', 'warm'], occasions: ['birthday', 'thanks'],
    stems: 'Sunflowers, orange roses, yellow gerberas, purple statice, greenery',
  }),
  demo({
    slug: 'happy-mix', name: 'Happy Mix', price: 249, size: 'Classic',
    description: 'A cheerful mix of roses, gerberas and alstroemeria in every happy color.',
    colors: ['bright', 'pastel', 'warm'], occasions: ['birthday', 'just', 'other'],
    stems: 'Red and peach roses, orange and pink gerberas, alstroemeria, lisianthus',
  }),
  demo({
    slug: 'confetti', name: 'Confetti', price: 169, size: 'Petite',
    description: 'Red gerberas, yellow daisies and pink stock — a little party in a vase.',
    colors: ['bright'], occasions: ['birthday', 'other', 'just'],
    stems: 'Red gerberas, yellow daisies, pink stock, purple statice',
  }),
  demo({
    slug: 'rose-romance', name: 'Rose Romance', price: 319, size: 'Grand',
    description: 'Red and pink roses softened with gypsophila and eucalyptus.',
    colors: ['red', 'pastel'], occasions: ['romantic'],
    stems: 'Red roses, pink roses, gypsophila, eucalyptus',
  }),
  demo({
    slug: 'lime-and-cream', name: 'Lime & Cream', price: 179, size: 'Petite',
    description: 'Cream roses with fresh green blooms — elegant and understated.',
    colors: ['white'], occasions: ['romantic', 'thanks', 'just'],
    stems: 'Cream roses, green chrysanthemums, green hydrangea, lisianthus',
  }),
  demo({
    slug: 'velvet-rose', name: 'Velvet Rose', price: 349, size: 'Grand',
    description: 'Deep red and pink roses — a rich, classic declaration of love.',
    colors: ['red'], occasions: ['romantic'],
    stems: 'Deep red roses, pink roses, eucalyptus, wax flower',
  }),
  demo({
    slug: 'little-prince', name: 'Little Prince', price: 279, size: 'Grand',
    description: 'Blue hydrangea, iris and white roses to welcome a baby boy.',
    colors: ['purple', 'white'], occasions: ['baby'],
    stems: 'Blue hydrangea, purple iris, white roses, greenery',
  }),
  demo({
    slug: 'baby-blue', name: 'Baby Blue', price: 249, size: 'Classic',
    description: 'Soft blues and whites for a new baby boy.',
    colors: ['purple', 'white'], occasions: ['baby'],
    stems: 'Blue hydrangea, white roses, blue lisianthus, gypsophila',
  }),
  demo({
    slug: 'sky-blue', name: 'Sky Blue', price: 179, size: 'Petite', stock: 0,
    description: 'Blue delphinium and white gerberas — fresh as a clear sky.',
    colors: ['purple', 'white'], occasions: ['baby', 'thanks'],
    stems: 'Blue delphinium, white gerberas, white roses, eucalyptus',
  }),
  demo({
    slug: 'pink-gerbera-joy', name: 'Pink Gerbera Joy', price: 179, size: 'Petite',
    description: 'Pink gerberas and roses with gypsophila — sweet for a baby girl.',
    colors: ['pastel'], occasions: ['baby', 'birthday'],
    stems: 'Pink gerberas, pink roses, white lisianthus, gypsophila',
  }),
  demo({
    slug: 'blush-hydrangea', name: 'Blush Hydrangea', price: 289, size: 'Grand',
    description: 'Pink hydrangea, cream roses and alstroemeria in soft blush tones.',
    colors: ['pastel'], occasions: ['baby', 'thanks'],
    stems: 'Pink hydrangea, cream roses, pink alstroemeria',
  }),
  demo({
    slug: 'sweet-petals', name: 'Sweet Petals', price: 259, size: 'Classic',
    description: 'Pink and cream roses with spray roses and wax flower — delicate and romantic.',
    colors: ['pastel'], occasions: ['baby', 'just', 'romantic'],
    stems: 'Pink and cream roses, spray roses, wax flower',
  }),
  // Not in the demo: keeps a hidden draft in the dev data (public-access tests rely on it).
  {
    slug: 'spring-draft', name: 'Spring Draft', status: 'draft', price: '200.00', stock: 3,
    description: 'Unpublished sample — must never be visible to visitors.',
    colors: ['pastel', 'white'], occasions: ['birthday'],
    contents: [{ flower_name: 'Ranunculus', quantity: 8 }],
  },
];

// Earlier dev sample data, replaced by the demo catalog. Deleting cascades to their junction rows.
const LEGACY = {
  bouquets: ['classic-red-roses', 'pink-birthday-mix', 'white-welcome', 'sunny-thanks'],
  colors: ['pink', 'yellow'],
  occasions: ['romance', 'new-baby', 'thank-you'],
};

const api = await connect();

/** Creates the item if its slug is new. With `refresh`, an existing item is updated to match the seed. */
async function upsertBySlug(collection, item, { refresh = false } = {}) {
  const [existing] = await api.get(`/items/${collection}${query({ 'filter[slug][_eq]': item.slug, limit: '1' })}`);
  if (existing) {
    if (refresh) await api.patch(`/items/${collection}/${existing.id}`, item);
    return { id: existing.id, created: false };
  }
  const created = await api.post(`/items/${collection}`, item);
  return { id: created.id, created: true };
}

let removed = 0;
for (const [collection, slugs] of Object.entries(LEGACY)) {
  const items = await api.get(`/items/${collection}${query({ 'filter[slug][_in]': slugs.join(','), fields: 'id' })}`);
  if (items.length === 0) continue;
  await api.delete(`/items/${collection}`, items.map((item) => item.id));
  removed += items.length;
}

// Colors and occasions are refreshed (names and swatches follow the demo, e.g. the earlier "Red" → "Romantic
// reds"); bouquets are only created, so edits made in the admin survive a re-seed.
const colorIds = {};
for (const color of COLORS) colorIds[color.slug] = (await upsertBySlug('colors', color, { refresh: true })).id;
const occasionIds = {};
for (const occasion of OCCASIONS) {
  occasionIds[occasion.slug] = (await upsertBySlug('occasions', occasion, { refresh: true })).id;
}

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

console.log(
  `Seeded ${COLORS.length} colors, ${OCCASIONS.length} occasions, ${BOUQUETS.length} bouquets (${created} new)` +
    (removed ? `; removed ${removed} legacy sample items.` : '.'),
);
