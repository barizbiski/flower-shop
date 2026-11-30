import type { Bouquet } from '@flower-shop/shared';

/** What the catalog page shows while it reads bouquets from Directus. */
export type BouquetsState =
  | { status: 'loading' }
  | { status: 'error' }
  /** `refreshing`: these are the previous filter's bouquets while the new filter loads. */
  | { status: 'ready'; bouquets: Bouquet[]; refreshing: boolean };
