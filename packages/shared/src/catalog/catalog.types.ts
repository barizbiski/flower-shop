/** An occasion a bouquet suits (e.g. Birthday), managed by the owner in Directus. */
export interface Occasion {
  id: number;
  name: string;
  slug: string;
}

/** A published ready-made bouquet as the web client shows it. */
export interface Bouquet {
  id: number;
  slug: string;
  name: string;
  /** Plain text; empty when the owner left it blank. */
  description: string;
  /** Price in shekels (₪). */
  price: number;
  /** Units in stock; 0 means sold out. */
  stock: number;
  /** Directus file id of the cover image, or null when there is none. */
  coverImage: string | null;
  occasions: Occasion[];
}
