/** Copy of the catalog page (from the design canvas's "Catalog – Ready-made bouquets"). */
export const CATALOG_COPY = {
  eyebrow: 'Catalog · Ready-made bouquets',
  title: 'Designed by florists, matched to the moment',
  intro:
    'Every bouquet is tagged with the occasions it suits, so you can shop by event — no flower know-how required.',
  loading: 'Loading bouquets…',
  empty: 'No bouquets are available right now. Please check back soon.',
  error: "We couldn't load the bouquets. Please refresh the page or try again in a moment.",
  soldOut: 'Sold out',
  perfectFor: 'Perfect for:',
} as const;

/** Width of the card's cover image request, in px (≈ 2× the widest card column). */
export const COVER_IMAGE_WIDTH = 640;

/** Soft backgrounds behind the bouquet images, from the design; cards cycle through them in order. */
export const CARD_TINTS = [
  '#FFF6DC',
  '#FCEFF2',
  '#F4F1EC',
  '#F1EFF8',
  '#EEF2EC',
  '#F3EEF3',
  '#FFF0F3',
  '#F9E6E8',
  '#F2F4EE',
] as const;
