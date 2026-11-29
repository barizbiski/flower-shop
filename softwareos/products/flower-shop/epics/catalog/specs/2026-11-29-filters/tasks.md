# Tasks — Filters

> Epic: catalog
> Spec: 2026-11-29-filters
> Branch: feat/catalog/filters

## Prerequisite

- [ ] T1 Rebase feat/catalog/filters onto browse once it merges (needs BouquetsPage, Directus client, shared bouquet types)

## Filter logic

- [ ] T2 packages/shared/src/catalog/budget.ts: BUDGET_TIERS (180/250/350) + export from index.ts
- [ ] T3 features/catalog/filters/catalogFilters.ts: parseFilters, toSearchParams (omit defaults), toDirectusFilter
- [ ] T4 features/catalog/filters/useCatalogFilters.ts: URL-backed state (useSearchParams, replace) with setBudget/setColor/clear
- [ ] T5 features/catalog/filters/colors.api.ts: fetchColors() from Directus /items/colors (name, slug, hex, sorted)

## UI

- [ ] T6 FilterChipRow.tsx: labelled row of pill buttons with aria-pressed, 44px, wraps on phone
- [ ] T7 CatalogFilters.tsx: Budget row, Color row (swatches), "Showing N bouquets"
- [ ] T8 EmptyFilterResult.tsx: "No bouquets match both filters yet." + Clear filters
- [ ] T9 Wire into browse's BouquetsPage: render filters, pass toDirectusFilter() to the bouquets query, show empty state

## Verification

- [ ] T10 Run QA against acceptance criteria (qa skill)
