import { useEffect, useState } from 'react';
import { fetchBouquets } from './catalog.api';
import type { BouquetsState } from './catalog.types';
import type { BouquetFilter } from './filters/filters.utils';

/**
 * Loads the catalog, narrowed by `filter`, and loads it again whenever the filter changes. While a
 * new filter loads, the previous bouquets stay on screen with `refreshing: true` (so the page can
 * show that it's working) instead of flashing a loading message; a response for a filter that has
 * since changed is dropped. Nothing is cached, so reloading the page always shows what the owner
 * currently has in Directus.
 *
 * `filter` is compared by reference: memoize it (see `BouquetsPage`) so an unchanged filter doesn't refetch.
 */
export function useBouquets(filter?: BouquetFilter): BouquetsState {
  const [state, setState] = useState<BouquetsState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    setState((prev) => (prev.status === 'ready' ? { ...prev, refreshing: true } : prev));
    fetchBouquets(filter)
      .then((bouquets) => active && setState({ status: 'ready', bouquets, refreshing: false }))
      .catch(() => active && setState({ status: 'error' }));
    return () => {
      active = false;
    };
  }, [filter]);

  return state;
}
