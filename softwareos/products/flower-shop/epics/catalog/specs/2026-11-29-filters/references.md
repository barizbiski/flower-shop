# References for Filters

## Related Specs

_None._ The pre-flight check found no overlap: the only indexed spec, `cms-setup`, covers Directus
infrastructure (`directus/**`, `docker-compose.yml`, `.env.example`).

Builds on [`browse`](../2026-11-29-browse/spec.md), which owns the `/bouquets` page, the frontend Directus client and the
shared bouquet types. T9 edits browse's `BouquetsPage` to mount the filters.

## Similar Implementations

### Demo canvas — catalog page

- **Location:** https://claude.ai/artifact/PdKd3SZELharkGgtHa5MwM, artboard "Catalog – Ready-made bouquets" (`Bouquets`)
- **Relevance:** the agreed look and behaviour of the filters.
- **Key patterns:** labelled rows of pill chips, single-select per row with an `All` / `Any price` default,
  selected chip filled dark, cumulative budget tiers (Up to ₪180 / ₪250 / ₪350), "Showing N bouquets"
  under the rows, a dashed empty-state box. Its Occasion row is replaced by Color in this spec.

### Auth feature folder

- **Location:** `apps/frontend/src/features/auth/`
- **Relevance:** the existing frontend feature layout to follow in `features/catalog/filters/`.
- **Key patterns:** `*.api.ts` for requests, `use*.ts` hooks for state, `*.constants.ts`, components per file.

### Dev seed data

- **Location:** `directus/scripts/seed.mjs`
- **Relevance:** the sample colors (red, pink, white, yellow) and prices (120–240) QA runs against.
- **Key patterns:** one draft bouquet (must never appear) and one sold-out bouquet (still listed).
