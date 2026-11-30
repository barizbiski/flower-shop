import type { Color } from '@flower-shop/shared';
import { readItems } from '@directus/sdk';
import { cms } from '../../../lib/cms/cms';

/** Every color the owner has defined, sorted by name, for the Color filter row. */
export async function fetchColors(): Promise<Color[]> {
  const rows = await cms.request(
    readItems('colors', {
      fields: ['id', 'name', 'slug', 'hex'],
      sort: ['name'],
      limit: -1,
    }),
  );

  return rows.map((row) => ({ id: row.id, name: row.name, slug: row.slug, hex: row.hex }));
}
