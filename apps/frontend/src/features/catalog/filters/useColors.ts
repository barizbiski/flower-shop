import type { Color } from '@flower-shop/shared';
import { useEffect, useState } from 'react';
import { fetchColors } from './colors.api';

/** The owner's colors for the Color filter row: `null` until they load, `[]` if they fail to. */
export function useColors(): Color[] | null {
  const [colors, setColors] = useState<Color[] | null>(null);

  useEffect(() => {
    let active = true;
    fetchColors()
      .then((loaded) => active && setColors(loaded))
      // The catalog still works without color chips; the budget filter stays available.
      .catch(() => active && setColors([]));
    return () => {
      active = false;
    };
  }, []);

  return colors;
}
