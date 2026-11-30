# Bouquet Catalog — Tech Plan

> Epic: epic.md · Product: ../../mission.md

## Approach

Directus (headless CMS, run in Docker) is connected to the existing PostgreSQL database and owns the
catalog content: collections for `bouquets`, `colors`, `occasions` and bouquet contents, linked through
junction collections, with bouquet images stored as Directus files (served with on-the-fly
transforms). The owner edits bouquets, prices, stock and images in the Directus admin. The web client
reads the catalog straight from the Directus REST API via `@directus/sdk`, including the budget and
color filters, under a read-only public role limited to published bouquets and selected fields. The
frontend code lives in `apps/frontend/src/features/catalog/`, and the shared bouquet types live in
`packages/shared/src/`. NestJS keeps auth, cart, checkout and stock. Because both share one database,
at checkout it reads the bouquet's price from the same `bouquets` table and decrements its stock
atomically in its own transaction.

## Architecture Impact

- **New service:** Directus, with its own `directus_*` system tables in the shared PostgreSQL.
- **Schema ownership is split by table:** catalog collections are owned by Directus and versioned as a
  committed Directus schema snapshot (`directus schema snapshot` / `directus schema apply`).
  node-pg-migrate (`apps/backend/src/db/migrations/`) keeps owning users, sessions and orders. Neither
  tool touches the other's tables.
- **Web client:** a second API origin. It calls NestJS for auth, cart and checkout, and Directus for the catalog.
- **Owner workflow:** restocking and catalog edits move from editing the database directly to the Directus admin.
- `architecture.md` must be updated to reflect the above (new component, data flow, owner admin).

## Risks & Unknowns

- Two schema-management tools on one database: the table-ownership split must be enforced, and
  checkout code depends on catalog columns it doesn't own.
- Public role permissions: no drafts or internal fields may leak. Open question: should the site get the raw
  stock number, or only an in-stock flag?
- Hosting and hardening Directus: admin credentials, and the admin UI must not be publicly exposed. It
  also has its own deployment and backups.
- License: Directus is BSL. It's free under $5M annual revenue; confirm this applies.
- The budget price ranges are TBD and must match the guided questionnaire's budget step.
- i18n: content stays English for MVP. Hebrew will later need Directus translations.
- Real bouquet data and images from the owner are TBD.

## Candidate Specs

- `cms-setup` — Directus in Docker Compose on the shared Postgres: collections and a schema snapshot, owner and public roles, image storage
- `browse` — catalog grid page reading from Directus, with a "Sold out" label
- `filters` — budget ranges + color through a Directus filter query, reflected in the URL
- `product-page` — product page by slug (images, price, contents, suitable occasions)
