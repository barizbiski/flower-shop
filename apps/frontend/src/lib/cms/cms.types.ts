// Directus rows of the catalog collections, as the public role can read them (see
// directus/scripts/access.mjs). Relational fields hold ids unless expanded through `fields`.

export interface CmsOccasion {
  id: number;
  name: string;
  slug: string;
}

export interface CmsColor {
  id: number;
  name: string;
  slug: string;
  /** CSS hex color, e.g. "#F5A3B7". */
  hex: string;
}

/** Junction row of the bouquets ↔ colors many-to-many. */
export interface CmsBouquetColor {
  id: number;
  bouquets_id: number | CmsBouquet;
  colors_id: number | CmsColor;
}

/** Junction row of the bouquets ↔ occasions many-to-many. */
export interface CmsBouquetOccasion {
  id: number;
  bouquets_id: number | CmsBouquet;
  occasions_id: number | CmsOccasion;
}

export interface CmsBouquet {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  /** Directus returns decimals as strings, e.g. "180.00". */
  price: string;
  stock: number;
  /** Directus file id. */
  cover_image: string | null;
  sort: number | null;
  colors: number[] | CmsBouquetColor[];
  occasions: number[] | CmsBouquetOccasion[];
}

/** Collections the web client reads, keyed by Directus collection name. */
export interface CatalogSchema {
  bouquets: CmsBouquet[];
  bouquets_colors: CmsBouquetColor[];
  bouquets_occasions: CmsBouquetOccasion[];
  colors: CmsColor[];
  occasions: CmsOccasion[];
}
