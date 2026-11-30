# Filters — budget and color on the catalog

> Epic: ../../epic.md
> Status: in-progress
> Branch: feat/catalog/filters
> Covers: apps/frontend/src/features/catalog/filters/**, packages/shared/src/catalog/budget.ts, /bouquets?budget=&color= (query params)

## Overview

Adds two filter rows above the catalog grid, Budget and Color, so shoppers can narrow the ready-made
bouquets to what they can afford and what they like. Filtering runs as a Directus filter query, and the
selection lives in the URL so it is shareable and survives refresh. Builds on `browse` (the `/bouquets`
page, its Directus client and shared bouquet types), which must land first; this spec only adds the
filter UI and query. Look and behaviour follow the demo canvas's catalog page, with its Occasion row
replaced by Color (the brief keeps occasion in the guided questionnaire only).

## Goals & User Stories

- As a shopper, I can filter by a budget so I only see bouquets I can afford.
- As a shopper, I can filter by color so I find bouquets that match my taste or the occasion.
- As a shopper, I can combine both filters and share or refresh the page without losing them.

## Acceptance Criteria

1. AC1: Above the grid, a **Budget** row shows the chips `Any price`, `Up to ₪180`, `Up to ₪250`,
   `Up to ₪350`. Exactly one is selected; `Any price` is the default. `Up to ₪N` shows bouquets with price ≤ N.
2. AC2: A **Color** row shows `All` plus one chip per color from Directus `colors` (name + hex swatch,
   sorted by name). Exactly one is selected; `All` is the default. Picking a color shows bouquets tagged
   with that color.
3. AC3: Budget and color combine (AND). The grid updates without a full page reload.
4. AC4: The selection is in the URL as `?budget=<max>&color=<slug>` (e.g. `/bouquets?budget=250&color=pink`).
   Defaults are omitted from the URL. Opening or refreshing such a URL restores the same selection and results.
5. AC5: An unknown or invalid `budget`/`color` value falls back to its default without an error.
6. AC6: Under the rows, "Showing N bouquets" reflects the filtered count.
7. AC7: When nothing matches, the grid is replaced by "No bouquets match both filters yet." and a
   `Clear filters` button that resets both rows (and the URL) to defaults.
8. AC8: Filtering is done by Directus (filter query), not by downloading all bouquets and filtering in
   the browser. Only published bouquets are ever returned (public role, from cms-setup).
9. AC9: Chips are real buttons with `aria-pressed`, keyboard-reachable, at least 44px tall; works at phone
   width (rows wrap). Works without logging in.

## Technical Approach

- **Shared constant** `packages/shared/src/catalog/budget.ts`: `BUDGET_TIERS` = `[{ max: 180, label: 'Up to ₪180' }, …250, …350]`
  plus an `ANY_BUDGET_LABEL`; exported from `packages/shared/src/index.ts` so the guided questionnaire can reuse it.
- **Filter state** `features/catalog/filters/filters.utils.ts` (pure functions; not `catalogFilters.ts`, which
  would differ from `CatalogFilters.tsx` only by case and break imports on case-insensitive file systems):
  - `parseFilters(searchParams)` → `{ budget: number | null, color: string | null }`; rejects values not in
    `BUDGET_TIERS` / not a slug shape.
  - `toSearchParams(filters)`: omits defaults.
  - `toDirectusFilter(filters)` → `{ price: { _lte: max } }` and
    `{ colors: { colors_id: { slug: { _eq: slug } } } }` joined with `_and`.
- **Hook** `useCatalogFilters.ts`: wraps React Router `useSearchParams`; `setBudget`, `setColor` and `clear`
  update the URL with `replace: true` (no history spam).
- **Colors** `colors.api.ts`: `fetchColors()` → `GET /items/colors?fields=name,slug,hex&sort=name`
  through browse's Directus client. Adds `CmsColor` / `CmsBouquetColor` and the `colors` relation to browse's
  `lib/cms/cms.types.ts`, and a shared `Color` type next to `Occasion` in `packages/shared/src/catalog/catalog.types.ts`.
  `useColors.ts` loads them once for the page (`null` while loading, `[]` on failure).
- **UI**: `FilterChipRow.tsx` (label + chip buttons, `aria-pressed`), `CatalogFilters.tsx` (Budget row,
  Color row with swatches from a `colors` prop, "Showing N bouquets"), `EmptyFilterResult.tsx` (message +
  Clear filters, using the shared `Button`). Tailwind, styles from the demo (pill chips, selected = dark fill).
- **Wiring** (browse-owned files, besides the type additions above):
  - `catalog.api.ts`: `fetchBouquets(filter?)` passes the Directus filter to `readItems`.
  - `useBouquets.ts`: `useBouquets(filter?)` refetches when the (memoized) filter changes, keeps the previous
    bouquets on screen meanwhile with `refreshing: true` (grid dimmed, `aria-busy`, count blank), and drops
    responses for a filter that has since changed.
  - `BouquetsPage.tsx`: renders `<CatalogFilters>` above the grid and `<EmptyFilterResult>` when filters
    match nothing (browse's own empty message stays for an empty catalog). A well-formed color slug the
    owner doesn't have falls back to "All" and is removed from the URL once the colors have loaded (AC5).

## Out of Scope

- The `/bouquets` page, grid, cards and "Sold out" label (`browse`).
- Occasion filter (guided questionnaire only), multi-select, price sorting, a "₪350 and up" tier.
- Product page (`product-page`), search, cart.
- Automated tests (setup mode, QA-only for this spec).

## Standards Applied

- [global/git-workflow](../../../../../../standards/global/git-workflow.md) — branch naming, commit style, small PRs
- [global/tech-stack](../../../../../../standards/global/tech-stack.md) — React 18, TypeScript, Tailwind v4

## Changelog

| Date | Author | Type | Change | Ref |
|---|---|---|---|---|
| 2026-11-29 | barizbiski | created | Initial shaping | — |
| 2026-11-29 | barizbiski | change | Aligned with the browse spec: page route `/catalog` → `/bouquets`, `CatalogPage` → `BouquetsPage` | — |
| 2026-11-29 | barizbiski | change | Filter logic file named `filters.utils.ts` (case clash with `CatalogFilters.tsx`); color types added to browse's `cms.types.ts` and shared `catalog.types.ts` | T3, T5 |
| 2026-11-29 | barizbiski | change | Wiring: `useColors` hook (CatalogFilters takes `colors` as a prop); `fetchBouquets`/`useBouquets` take the filter; unknown color slugs fall back to "All"; status → in-progress | T9 |
| 2026-11-30 | barizbiski | change | PR review: refreshing state (dimmed grid, `aria-busy`, blank count while loading); filter memoized with `useMemo` instead of a `JSON.stringify` key; catalog greens moved to `@theme` tokens | T11–T13 |
