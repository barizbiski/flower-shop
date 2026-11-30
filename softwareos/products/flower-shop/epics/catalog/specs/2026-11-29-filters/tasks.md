# Tasks — Filters

> Epic: catalog
> Spec: 2026-11-29-filters
> Branch: feat/catalog/filters

## Prerequisite

- [x] T1 Rebase feat/catalog/filters onto browse once it merges (needs BouquetsPage, Directus client, shared bouquet types)

## Filter logic

- [x] T2 packages/shared/src/catalog/budget.ts: BUDGET_TIERS (180/250/350) + export from index.ts
- [x] T3 features/catalog/filters/filters.utils.ts: parseFilters, toSearchParams (omit defaults), toDirectusFilter
- [x] T4 features/catalog/filters/useCatalogFilters.ts: URL-backed state (useSearchParams, replace) with setBudget/setColor/clear
- [x] T5 features/catalog/filters/colors.api.ts: fetchColors() from Directus /items/colors (name, slug, hex, sorted)

## UI

- [x] T6 FilterChipRow.tsx: labelled row of pill buttons with aria-pressed, 44px, wraps on phone
- [x] T7 CatalogFilters.tsx: Budget row, Color row (swatches), "Showing N bouquets"
- [x] T8 EmptyFilterResult.tsx: "No bouquets match both filters yet." + Clear filters
- [x] T9 Wire into browse's BouquetsPage: render filters, pass toDirectusFilter() to the bouquets query, show empty state

## Verification

- [ ] T10 Run QA against acceptance criteria (qa skill)

## PR review follow-ups

- [x] T11 useBouquets: `refreshing` state — dim the grid, `aria-busy`, blank count while a new filter loads
- [x] T12 BouquetsPage: memoize the Directus filter with useMemo (replaces the JSON.stringify key)
- [x] T13 index.css @theme: catalog green tokens; replace hard-coded hex in catalog components
