# Browse — ready-made bouquet catalog page

> Epic: ../../epic.md
> Status: in-progress
> Branch: feat/catalog/browse
> Covers: /bouquets, apps/frontend/src/features/catalog/**, apps/frontend/src/lib/cms/**, packages/shared/src/catalog/catalog.types.ts, apps/frontend/.env.example

## Overview

A public `/bouquets` page that lists every published ready-made bouquet as a grid of cards, read
straight from Directus with `@directus/sdk`, and marks bouquets with stock 0 as "Sold out". It is the
first web-client consumer of the content model and public policy built in `cms-setup`, and creates the
Directus client and shared catalog types that `filters` and `product-page` will reuse. Serves the
epic's success criteria "the catalog lists every published bouquet", "stock 0 → Sold out", "works
without logging in" and "owner changes appear without a deploy". Visual reference: the design canvas
artboard "Catalog – Ready-made bouquets" (see references.md); only the parts this spec implements are built.

## Goals & User Stories

- As a shopper, I can browse all ready-made bouquets so I can see what the shop offers.
- As a shopper, I can see when a bouquet is sold out, so I don't try to buy something unavailable.
- As a shopper, I can browse the catalog without logging in.
- As the owner, a bouquet I publish, edit or restock in Directus shows up on the site without a deploy.

## Acceptance Criteria

1. AC1: `/bouquets` opens without logging in. The Header is unchanged (no "Bouquets" link — the design has none).
2. AC2: The page lists every `published` bouquet from Directus, in the owner's `sort` order (then by
   name). Draft and archived bouquets never appear.
3. AC3: Each card shows the cover image (served through a Directus `/assets` resize transform), the
   name, the price in shekels (e.g. `₪180`, `₪179.90`), the description (clamped to 3 lines) and, when
   the bouquet has occasions, "Perfect for: <occasion names>".
4. AC4: A bouquet with stock 0 shows a visible "Sold out" label on its card; bouquets with stock > 0 don't.
5. AC5: Buttons and controls for features that aren't implemented yet (wishlist heart, gift options,
   add to cart, view details, filters, "Build your own", "Take the guide") are not rendered at all —
   not even as disabled or decorative elements. Each one is added by the spec that implements it.
6. AC6: While loading, the page shows a loading state; with no published bouquets it shows an empty
   state; if Directus can't be reached it shows an error message instead of crashing.
7. AC7: A bouquet without a cover image shows a neutral placeholder in the image area.
8. AC8: A change the owner makes in the Directus admin (publish, price, stock, image) appears after
   reloading `/bouquets`, with no rebuild or deploy.
9. AC9: The grid is responsive — one column at phone width, `auto-fill` columns of at least 270px
   above it — and follows the design's look (DM Serif Display names, rounded white cards).
10. AC10: `VITE_DIRECTUS_URL` is documented in `apps/frontend/.env.example`; `npm run typecheck` and
    `npm run build` pass.

## Technical Approach

- **Dependency & config:** add `@directus/sdk` to `apps/frontend`. `VITE_DIRECTUS_URL` (default
  `http://localhost:8055`), typed in the Vite env typings and documented in a new
  `apps/frontend/.env.example` (Vite reads env from `apps/frontend/`; the root `.env.example` belongs to
  cms-setup). Directus CORS already allows `WEB_ORIGIN` (cms-setup AC7).
- **Shared types** — `packages/shared/src/catalog/catalog.types.ts`, exported from the package index:
  `Bouquet` (`id`, `slug`, `name`, `description`, `price`, `stock`, `coverImage`, `occasions`) and
  `Occasion` (`id`, `name`, `slug`). Domain types in camelCase; mapping from Directus rows happens in the
  frontend API layer.
- **CMS client** — `apps/frontend/src/lib/cms/`: `cms.ts` exports one
  `createDirectus<CatalogSchema>(url).with(rest())` instance, `cms.types.ts` holds the Directus row
  schema (`bouquets`, `bouquets_occasions`, `occasions`), `assets.ts` exports
  `assetUrl(fileId, { width })` → `${url}/assets/<id>?width=…&format=webp`. No auth: public role only.
- **API** — `features/catalog/catalog.api.ts`: `fetchBouquets()` calls `readItems('bouquets', { fields:
  [id, slug, name, description, price, stock, cover_image, occasions.occasions_id.{id,name,slug}],
  sort: ['sort', 'name'], limit: -1 })` and maps rows to `Bouquet` (Directus returns decimals as
  strings → `Number(price)`). Status filtering is enforced server-side by the public policy; no client
  filter is relied on.
- **State** — `features/catalog/useBouquets.ts`: fetch on mount, returns `{ status: 'loading' | 'error'
  | 'ready', bouquets }`. No caching, so a reload always shows current Directus data (AC8).
- **UI** — `features/catalog/BouquetsPage.tsx` (header copy from the design: "Ready-made bouquets",
  subtitle; loading / empty / error states using the existing `Heading` and `Alert` components) and
  `BouquetCard.tsx` (square image area, "Sold out" pill on the image, name + price row, clamped
  description, "Perfect for"). Price formatting and copy in `catalog.utils.ts` / `catalog.constants.ts`,
  following the auth feature folders' layout. Styling copies the design's catalog artboard exactly:
  `#EEF2EC` page header, uppercase `#2F5D46` eyebrow, 52px display title, cards with a `#E3E6E1` border
  and the design's soft image tints (`CARD_TINTS`, cycled per card).
- **Routing** — add `bouquets: '/bouquets'` to `constants/routes.ts` and a route in `App.tsx` (shared
  files, not owned by this spec). No Header link.

## Out of Scope

- Budget / color filters (`filters`) and the occasion filter (excluded by the brief).
- The product page and any "View details" link (`product-page`) — cards become links there.
- Wishlist, gift add-ons, add to cart, size badge, "Build your own" tab, "Take the guide" button and
  the chat assistant shown in the design — none of them is rendered (no disabled placeholders); each
  is added when its feature is implemented.
- Pagination, search, sorting controls.
- Automated tests (setup mode; verified by QA).
- Changes to the Directus schema or public policy (`cms-setup`).

## Standards Applied

- [global/git-workflow](../../../../../../standards/global/git-workflow.md) — branch naming, commit style, small PRs
- [global/tech-stack](../../../../../../standards/global/tech-stack.md) — React 18 + TypeScript, Tailwind v4, Vite

## Changelog

| Date | Author | Type | Change | Ref |
|---|---|---|---|---|
| 2026-11-29 | barizbiski | created | Initial shaping | — |
| 2026-11-29 | barizbiski | change | No "Bouquets" link in the Header (AC1); page and card styling matched exactly to the design's catalog artboard | T6, T7, T8 |
