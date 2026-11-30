import type { Bouquet } from '@flower-shop/shared';

/** What the catalog page shows while it reads bouquets from Directus. */
export type BouquetsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; bouquets: Bouquet[] };
