# Tasks — CMS setup

> Epic: catalog
> Spec: 2026-11-29-cms-setup
> Branch: feat/catalog/cms-setup

## Infrastructure

- [x] T1 docker-compose.yml: add `directus` service (pinned 11.x, depends_on db, port 8055, uploads volume, env)
- [x] T2 .env.example: Directus variables with placeholders (KEY, SECRET, ADMIN_EMAIL/ADMIN_PASSWORD, PUBLIC_URL, CORS_ORIGIN)

## Content model

- [x] T3 Collections `colors` (name, slug, hex) and `occasions` (name, slug)
- [x] T4 Collection `bouquets` (status, unique slug, name, description, price, stock ≥ 0, cover image, gallery)
- [x] T5 `bouquet_contents` (O2M) + M2M junctions bouquets↔colors and bouquets↔occasions
- [x] T6 Export `directus/schema/snapshot.yaml`; add npm scripts `cms:snapshot` / `cms:apply`

## Access

- [x] T7 Owner role + policy: catalog CRUD + file upload; no schema, settings or user management; no access to users/sessions/pgmigrations
- [x] T8 Public policy: read published bouquets (field allowlist incl. stock), colors, occasions and bouquet images; no writes

## Dev data & docs

- [x] T9 `directus/scripts/seed.mjs`: dev sample colors, occasions and bouquets
- [x] T10 `directus/README.md`: start, first admin, Owner user, snapshot workflow, table-ownership rule
- [x] T11 Update `softwareos/products/flower-shop/architecture.md` (Directus component, data flow, owner workflow)

## Verification

- [x] T12 Write tests for public access against a running Directus: published only, field allowlist, writes rejected (testing skill)
- [ ] T13 Run QA against acceptance criteria (qa skill)
