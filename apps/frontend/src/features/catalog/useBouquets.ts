import { useEffect, useState } from 'react';
import { fetchBouquets } from './catalog.api';
import type { BouquetsState } from './catalog.types';

/**
 * Loads the catalog once per mount. Nothing is cached, so reloading the page always shows what
 * the owner currently has in Directus.
 */
export function useBouquets(): BouquetsState {
  const [state, setState] = useState<BouquetsState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    fetchBouquets()
      .then((bouquets) => active && setState({ status: 'ready', bouquets }))
      .catch(() => active && setState({ status: 'error' }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}
