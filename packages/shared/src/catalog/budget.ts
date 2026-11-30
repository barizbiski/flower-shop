// Budget tiers for narrowing the catalog by price. Shared so the guided questionnaire can offer the same tiers.

/** A price ceiling: a tier matches bouquets priced at or below `max` shekels (₪). */
export interface BudgetTier {
  max: number;
  label: string;
}

/** Label of the default "no budget limit" choice, shown before the tiers. */
export const ANY_BUDGET_LABEL = 'Any price';

/** Cumulative price ceilings, lowest first. */
export const BUDGET_TIERS: readonly BudgetTier[] = [
  { max: 180, label: 'Up to ₪180' },
  { max: 250, label: 'Up to ₪250' },
  { max: 350, label: 'Up to ₪350' },
];
