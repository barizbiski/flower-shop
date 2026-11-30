import { ANY_BUDGET_LABEL, BUDGET_TIERS, type Color } from '@flower-shop/shared';
import type { CatalogFilters as Filters } from './filters.utils';
import { FilterChipRow, type FilterChipOption } from './FilterChipRow';
import { FILTERS_COPY } from './filters.constants';

const BUDGET_OPTIONS: FilterChipOption<number | null>[] = [
  { value: null, label: ANY_BUDGET_LABEL },
  ...BUDGET_TIERS.map((tier) => ({ value: tier.max, label: tier.label })),
];

interface CatalogFiltersProps {
  filters: Filters;
  /** The owner's colors (see `useColors`); `null` or empty shows only "All". */
  colors: readonly Color[] | null;
  onBudgetChange: (budget: number | null) => void;
  onColorChange: (color: string | null) => void;
  /** Number of bouquets matching the filters, or `null` while they load. */
  count: number | null;
}

/** The Budget and Color filter rows above the catalog grid, plus the matching count. */
export function CatalogFilters({ filters, colors, onBudgetChange, onColorChange, count }: CatalogFiltersProps) {
  const colorOptions: FilterChipOption<string | null>[] = [
    { value: null, label: FILTERS_COPY.allColors },
    ...(colors ?? []).map((color) => ({ value: color.slug, label: color.name, swatch: color.hex })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <FilterChipRow label={FILTERS_COPY.budget} options={BUDGET_OPTIONS} selected={filters.budget} onSelect={onBudgetChange} />
      <FilterChipRow label={FILTERS_COPY.color} options={colorOptions} selected={filters.color} onSelect={onColorChange} />
      <p role="status" className="m-0 mt-1 min-h-5 text-sm text-[#5B6660]">
        {count !== null && FILTERS_COPY.showing(count)}
      </p>
    </div>
  );
}
