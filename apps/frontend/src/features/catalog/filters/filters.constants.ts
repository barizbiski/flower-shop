/** Copy of the catalog filters (from the design canvas's catalog page). */
export const FILTERS_COPY = {
  budget: 'Budget',
  color: 'Color',
  allColors: 'All',
  noMatch: 'No bouquets match both filters yet.',
  clear: 'Clear filters',
  showing: (count: number) => `Showing ${count} ${count === 1 ? 'bouquet' : 'bouquets'}`,
} as const;
