import type { QueryFilter } from '@directus/sdk';
import { BUDGET_TIERS } from '@flower-shop/shared';
import type { CatalogSchema, CmsBouquet } from '../../../lib/cms/cms.types';

/** The shopper's catalog filters. `null` means the default: any price / all colors. */
export interface CatalogFilters {
  /** Price ceiling in ₪, always one of `BUDGET_TIERS`' `max` values. */
  budget: number | null;
  /** Slug of a Directus color. */
  color: string | null;
}

/** A Directus filter on the `bouquets` collection, in its JSON filter syntax. */
export type BouquetFilter = QueryFilter<CatalogSchema, CmsBouquet>;

/** Names of the URL query parameters, e.g. `/bouquets?budget=250&color=pink`. */
export const FILTER_PARAMS = { budget: 'budget', color: 'color' } as const;

export const DEFAULT_FILTERS: CatalogFilters = { budget: null, color: null };

/** Lowercase words joined by single hyphens, as Directus color slugs are written. */
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MAX_LENGTH = 64;

/**
 * Reads the filters from the URL. An unknown budget or a malformed color falls back to its default
 * rather than failing, so a hand-edited or stale link still opens the catalog.
 */
export function parseFilters(params: URLSearchParams): CatalogFilters {
  const rawBudget = params.get(FILTER_PARAMS.budget);
  const rawColor = params.get(FILTER_PARAMS.color);

  const tier = BUDGET_TIERS.find((t) => String(t.max) === rawBudget);
  const color = rawColor && rawColor.length <= SLUG_MAX_LENGTH && SLUG_RE.test(rawColor) ? rawColor : null;

  return { budget: tier ? tier.max : null, color };
}

/** Writes the filters as URL query parameters, leaving defaults out so the plain URL stays clean. */
export function toSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.budget !== null) params.set(FILTER_PARAMS.budget, String(filters.budget));
  if (filters.color !== null) params.set(FILTER_PARAMS.color, filters.color);
  return params;
}

/**
 * The Directus filter for the chosen budget and color (combined with AND), or `undefined` when no
 * filter is set. A color matches bouquets tagged with it through the bouquets ↔ colors junction.
 */
export function toDirectusFilter(filters: CatalogFilters): BouquetFilter | undefined {
  const clauses: BouquetFilter[] = [];
  if (filters.budget !== null) {
    // `price` is a decimal column that the SDK types as a string (how Directus returns it), so its
    // types forbid `_lte`. Directus itself compares decimals numerically.
    clauses.push({ price: { _lte: filters.budget } } as unknown as BouquetFilter);
  }
  if (filters.color !== null) clauses.push({ colors: { colors_id: { slug: { _eq: filters.color } } } });

  if (clauses.length === 0) return undefined;
  return clauses.length === 1 ? clauses[0] : { _and: clauses };
}
