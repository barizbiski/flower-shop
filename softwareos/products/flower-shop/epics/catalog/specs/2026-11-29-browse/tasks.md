# Tasks — Browse — ready-made bouquet catalog page

> Epic: catalog
> Spec: 2026-11-29-browse
> Branch: feat/catalog/browse

## Setup

- [ ] T1 Add `@directus/sdk` to apps/frontend; type `VITE_DIRECTUS_URL` in the Vite env typings; create `apps/frontend/.env.example`
- [ ] T2 Shared catalog types `Bouquet`, `Occasion` in `packages/shared/src/catalog/catalog.types.ts`, exported from the index
- [ ] T3 CMS client in `apps/frontend/src/lib/cms/` (`cms.ts`, `cms.types.ts`, `assets.ts` with `assetUrl`)

## Catalog page

- [ ] T4 `features/catalog/catalog.api.ts`: `fetchBouquets()` via `readItems` + row → `Bouquet` mapping
- [ ] T5 `features/catalog/useBouquets.ts`: loading / error / ready state
- [ ] T6 `features/catalog/BouquetCard.tsx`: image (+ placeholder), Sold out label, name, ₪ price, description, "Perfect for"
- [ ] T7 `features/catalog/BouquetsPage.tsx`: header copy, responsive grid, loading / empty / error states
- [ ] T8 Route `/bouquets` in `constants/routes.ts` + `App.tsx`; "Bouquets" link in `Header.tsx`

## Verification

- [ ] T9 Run QA against acceptance criteria (qa skill)
