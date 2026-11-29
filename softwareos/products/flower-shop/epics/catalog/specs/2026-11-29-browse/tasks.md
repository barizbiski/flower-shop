# Tasks — Browse — ready-made bouquet catalog page

> Epic: catalog
> Spec: 2026-11-29-browse
> Branch: feat/catalog/browse

## Setup

- [x] T1 Add `@directus/sdk` to apps/frontend; type `VITE_DIRECTUS_URL` in the Vite env typings; create `apps/frontend/.env.example`
- [x] T2 Shared catalog types `Bouquet`, `Occasion` in `packages/shared/src/catalog/catalog.types.ts`, exported from the index
- [x] T3 CMS client in `apps/frontend/src/lib/cms/` (`cms.ts`, `cms.types.ts`, `assets.ts` with `assetUrl`)

## Catalog page

- [x] T4 `features/catalog/catalog.api.ts`: `fetchBouquets()` via `readItems` + row → `Bouquet` mapping
- [x] T5 `features/catalog/useBouquets.ts`: loading / error / ready state
- [x] T6 `features/catalog/BouquetCard.tsx`: image (+ placeholder), Sold out label, name, ₪ price, description, "Perfect for"
- [x] T7 `features/catalog/BouquetsPage.tsx`: header copy, responsive grid, loading / empty / error states
- [x] T8 Route `/bouquets` in `constants/routes.ts` + `App.tsx` (no Header link)

## Verification

- [ ] T9 Run QA against acceptance criteria (qa skill)
