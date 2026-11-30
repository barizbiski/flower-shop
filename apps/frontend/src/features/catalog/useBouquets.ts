import { useEffect, useState } from 'react';
import { fetchBouquets } from './catalog.api';
import type { BouquetsState } from './catalog.types';
import type { BouquetFilter } from './filters/filters.utils';

/**
 * Loads the catalog, narrowed by `filter`, and loads it again whenever the filter changes. While a
 * new filter loads, the previous bouquets stay on screen instead of flashing a loading message; a
 * response for a filter that has since changed is dropped. Nothing is cached, so reloading the page
 * always shows what the owner currently has in Directus.
 */
export function useBouquets(filter?: BouquetFilter): BouquetsState {
  const [state, setState] = useState<BouquetsState>({ status: 'loading' });
  // Filters are rebuilt on every render; compare them by content so equal filters don't refetch.
  const filterKey = JSON.stringify(filter ?? null);

  useEffect(() => {
    let active = true;
    fetchBouquets(filter)
      .then((bouquets) => active && setState({ status: 'ready', bouquets }))
      .catch(() => active && setState({ status: 'error' }));
    return () => {
      active = false;
    };
    // `filterKey` stands in for `filter`: same content, same key.
  }, [filterKey]);

  return state;
}
