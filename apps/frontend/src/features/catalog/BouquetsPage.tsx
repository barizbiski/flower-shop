import { useEffect } from 'react';
import { Alert } from '../../components/ui/Alert/Alert';
import { BouquetCard } from './BouquetCard';
import { CARD_TINTS, CATALOG_COPY } from './catalog.constants';
import { CatalogFilters } from './filters/CatalogFilters';
import { EmptyFilterResult } from './filters/EmptyFilterResult';
import { toDirectusFilter } from './filters/filters.utils';
import { useCatalogFilters } from './filters/useCatalogFilters';
import { useColors } from './filters/useColors';
import { useBouquets } from './useBouquets';

/**
 * Public catalog of ready-made bouquets (/bouquets), read from Directus and laid out like the
 * design's catalog page, with the budget and color filters kept in the URL. The design's catalog
 * switch and guide button come with their specs.
 */
export function BouquetsPage() {
  const { filters, setBudget, setColor, clear } = useCatalogFilters();
  const colors = useColors();

  // A well-formed color slug that the owner doesn't have (e.g. a stale link) falls back to "All".
  const colorUnknown =
    filters.color !== null && colors !== null && colors.length > 0 && !colors.some((c) => c.slug === filters.color);
  useEffect(() => {
    if (colorUnknown) setColor(null);
  }, [colorUnknown, setColor]);

  const activeFilters = colorUnknown ? { ...filters, color: null } : filters;
  const hasFilters = activeFilters.budget !== null || activeFilters.color !== null;
  const state = useBouquets(toDirectusFilter(activeFilters));

  return (
    <main className="text-[#1E2B24]">
      <section className="bg-[#EEF2EC]">
        <div className="mx-auto max-w-[1240px] px-6 pt-12 pb-10">
          <p className="m-0 mb-2 text-[13px] font-semibold tracking-[0.08em] text-[#2F5D46] uppercase">
            {CATALOG_COPY.eyebrow}
          </p>
          <h1 className="m-0 mb-2.5 font-display text-[40px] leading-[1.05] font-normal tracking-[-0.02em] sm:text-[52px]">
            {CATALOG_COPY.title}
          </h1>
          <p className="m-0 max-w-[620px] text-[17px] leading-[1.55] text-[#46524B]">{CATALOG_COPY.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-7">
        <CatalogFilters
          filters={activeFilters}
          colors={colors}
          onBudgetChange={setBudget}
          onColorChange={setColor}
          count={state.status === 'ready' ? state.bouquets.length : null}
        />
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-5 pb-24">
        {state.status === 'loading' && (
          <p role="status" className="m-0 text-sm text-[#5B6660]">
            {CATALOG_COPY.loading}
          </p>
        )}

        {state.status === 'error' && <Alert>{CATALOG_COPY.error}</Alert>}

        {state.status === 'ready' && state.bouquets.length === 0 && hasFilters && <EmptyFilterResult onClear={clear} />}

        {state.status === 'ready' && state.bouquets.length === 0 && !hasFilters && (
          <p className="m-0 rounded-[22px] border-[1.5px] border-dashed border-[#B9C2BC] px-6 py-14 text-center text-[17px]">
            {CATALOG_COPY.empty}
          </p>
        )}

        {state.status === 'ready' && state.bouquets.length > 0 && (
          <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))]">
            {state.bouquets.map((bouquet, i) => (
              <li key={bouquet.id} className="flex">
                <BouquetCard bouquet={bouquet} tint={CARD_TINTS[i % CARD_TINTS.length]!} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
