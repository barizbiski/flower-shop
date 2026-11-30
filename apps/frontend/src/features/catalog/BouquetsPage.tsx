import { useEffect, useMemo } from 'react';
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

  const budget = filters.budget;
  const color = colorUnknown ? null : filters.color;
  const activeFilters = useMemo(() => ({ budget, color }), [budget, color]);
  const hasFilters = budget !== null || color !== null;
  // Stable while the filters are unchanged, so useBouquets only refetches when they change.
  const directusFilter = useMemo(() => toDirectusFilter(activeFilters), [activeFilters]);
  const state = useBouquets(directusFilter);
  const refreshing = state.status === 'ready' && state.refreshing;

  return (
    <main className="text-forest">
      <section className="bg-mist">
        <div className="mx-auto max-w-[1240px] px-6 pt-12 pb-10">
          <p className="m-0 mb-2 text-[13px] font-semibold tracking-[0.08em] text-forest-accent uppercase">
            {CATALOG_COPY.eyebrow}
          </p>
          <h1 className="m-0 mb-2.5 font-display text-[40px] leading-[1.05] font-normal tracking-[-0.02em] sm:text-[52px]">
            {CATALOG_COPY.title}
          </h1>
          <p className="m-0 max-w-[620px] text-[17px] leading-[1.55] text-forest-muted">{CATALOG_COPY.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-7">
        <CatalogFilters
          filters={activeFilters}
          colors={colors}
          onBudgetChange={setBudget}
          onColorChange={setColor}
          // Blank while refreshing, so the old count is never shown next to the new filter.
          count={state.status === 'ready' && !refreshing ? state.bouquets.length : null}
        />
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-5 pb-24">
        {state.status === 'loading' && (
          <p role="status" className="m-0 text-sm text-sage">
            {CATALOG_COPY.loading}
          </p>
        )}

        {state.status === 'error' && <Alert>{CATALOG_COPY.error}</Alert>}

        {state.status === 'ready' && state.bouquets.length === 0 && hasFilters && <EmptyFilterResult onClear={clear} />}

        {state.status === 'ready' && state.bouquets.length === 0 && !hasFilters && (
          <p className="m-0 rounded-[22px] border-[1.5px] border-dashed border-sage-line px-6 py-14 text-center text-[17px]">
            {CATALOG_COPY.empty}
          </p>
        )}

        {state.status === 'ready' && state.bouquets.length > 0 && (
          <ul
            aria-busy={refreshing}
            className={`m-0 grid list-none grid-cols-1 gap-6 p-0 transition-opacity sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] ${
              refreshing ? 'opacity-60' : ''
            }`}
          >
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
