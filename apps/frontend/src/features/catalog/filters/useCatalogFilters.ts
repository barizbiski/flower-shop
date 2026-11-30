import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DEFAULT_FILTERS, FILTER_PARAMS, parseFilters, toSearchParams, type CatalogFilters } from './filters.utils';

export interface CatalogFiltersControls {
  filters: CatalogFilters;
  /** `null` selects "Any price". */
  setBudget: (budget: number | null) => void;
  /** `null` selects "All" colors. */
  setColor: (color: string | null) => void;
  /** Back to any price and all colors. */
  clear: () => void;
}

/**
 * The catalog filters, stored in the URL so a filtered catalog can be shared and survives refresh.
 * Changes replace the current history entry rather than adding one per click, and leave any other
 * query parameters untouched.
 */
export function useCatalogFilters(): CatalogFiltersControls {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const update = useCallback(
    (change: Partial<CatalogFilters>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const merged = { ...parseFilters(prev), ...change };
          next.delete(FILTER_PARAMS.budget);
          next.delete(FILTER_PARAMS.color);
          toSearchParams(merged).forEach((value, key) => next.set(key, value));
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setBudget = useCallback((budget: number | null) => update({ budget }), [update]);
  const setColor = useCallback((color: string | null) => update({ color }), [update]);
  const clear = useCallback(() => update(DEFAULT_FILTERS), [update]);

  return { filters, setBudget, setColor, clear };
}
