import type { Bouquet } from '@flower-shop/shared';
import { readItems } from '@directus/sdk';
import { cms } from '../../lib/cms/cms';

/**
 * Every bouquet the public role can see, in the owner's order. Draft and archived bouquets are
 * filtered out by Directus itself (public policy `status = published`), not here. Every requested
 * field is within that role's allowlist.
 */
export async function fetchBouquets(): Promise<Bouquet[]> {
  const rows = await cms.request(
    readItems('bouquets', {
      fields: [
        'id',
        'slug',
        'name',
        'description',
        'price',
        'stock',
        'cover_image',
        { occasions: [{ occasions_id: ['id', 'name', 'slug'] }] },
      ],
      sort: ['sort', 'name'],
      limit: -1,
    }),
  );

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description ?? '',
    // Directus returns decimals as strings, e.g. "180.00".
    price: Number(row.price),
    stock: row.stock,
    coverImage: row.cover_image,
    // A junction row whose occasion was deleted comes back with occasions_id = null: skip it.
    occasions: (row.occasions ?? []).flatMap(({ occasions_id: o }) => (o ? [{ id: o.id, name: o.name, slug: o.slug }] : [])),
  }));
}
