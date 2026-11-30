# CMS setup — Directus for the bouquet catalog

> Epic: ../../epic.md
> Status: in-progress
> Branch: feat/catalog/cms-setup
> Covers: docker-compose.yml, directus/**, .env.example, package.json (cms:* scripts), Directus admin (:8055), Postgres schema cms

## Overview

Runs Directus next to the existing PostgreSQL and defines the catalog's content model, roles and image
storage, so the owner can manage bouquets and the web client can read them. It is the foundation for
the epic's other specs (`browse`, `filters`, `product-page`), which read from it. NestJS is unchanged in
this spec; checkout will later read price and decrement stock on the same `bouquets` table.
Shaped on the planning branch `feat/catalog/cms/spec`; implementation happens on `feat/catalog/cms-setup`.

## Goals & User Stories

- As the owner, I can add and edit bouquets, prices, stock, colors, occasions and images in an admin UI.
- As the web client, I can read published catalog content without logging in.
- As a developer, the catalog schema is versioned in the repo and I can reproduce it locally with one command.

## Acceptance Criteria

1. AC1: `docker compose up -d` starts Postgres and Directus (pinned version). The admin is at
   `http://localhost:8055`, and Directus uses the existing `flower_shop` database.
2. AC2: Applying the committed schema snapshot creates:
   - `colors` (name, slug, hex)
   - `occasions` (name, slug)
   - `bouquets` (status `draft`/`published`/`archived`, unique slug, name, description, price > 0 with 2
     decimals, stock integer ≥ 0 defaulting to 0, cover image, gallery)
   - `bouquet_contents` (bouquet, flower name, quantity ≥ 1)
   - many-to-many relations bouquets ↔ colors and bouquets ↔ occasions
3. AC3: The Owner role can create, edit and delete bouquets, colors, occasions and contents, and can
   upload images. It cannot see `users`, `sessions` or `pgmigrations`, and cannot change the schema,
   settings, roles or other users.
4. AC4: An unauthenticated (public) request:
   - can read only `published` bouquets, limited to an allow-listed set of fields (including `stock`),
     plus colors, occasions, and image files by id (display metadata only; only the owner uploads files);
   - doesn't get draft or archived bouquets back;
   - has every create, update and delete rejected.
5. AC5: An image uploaded in the admin is served from `/assets/<id>` and supports transforms (e.g.
   `?width=400`). It persists across container restarts.
6. AC6: The existing backend migrations and tests still pass. Directus never alters tables owned by
   node-pg-migrate, and those migrations never touch catalog tables.
7. AC7: `.env.example` documents every Directus variable with placeholders only. CORS allows only
   `WEB_ORIGIN`, and no real secret is committed.
8. AC8: `directus/README.md` explains:
   - how to start Directus and create the first admin;
   - how to create an Owner user;
   - how to export and apply the schema snapshot;
   - the table-ownership rule.

## Technical Approach

- Add a `directus` service to `docker-compose.yml`:
  - a pinned `directus/directus:11.9.3` image that maps port 8055;
  - an uploads volume, and `directus/schema/` mounted for the snapshot;
  - configuration through env: `DB_*` pointing at `db:5432/flower_shop`, `DB_SEARCH_PATH=cms`, `SECRET`,
    `ADMIN_EMAIL`/`ADMIN_PASSWORD`, `PUBLIC_URL`, `CORS_ENABLED`, `CORS_ORIGIN` and `STORAGE_LOCATIONS=local`.
  A one-off `cms-schema` service creates the `cms` Postgres schema before Directus starts.
- **Table ownership:** Directus lives in its own Postgres schema `cms` in the same database, and
  node-pg-migrate keeps `public` (`users`, `sessions`, `pgmigrations`). Directus can't see `public` at all.
  This is required, not just tidy: a snapshot applied where Directus sees other tables deletes them
  (confirmed with a dry run during implementation).
- **Schema:** built through the Directus API and exported with `directus schema snapshot` to
  `directus/schema/snapshot.yaml`. The npm scripts `cms:snapshot` and `cms:apply` run the CLI inside the container.
- **Roles and permissions** are data, not schema, so the snapshot doesn't carry them. `directus/scripts/access.mjs`
  (`npm run cms:access`) sets them up idempotently:
  - **Owner:** CRUD on the catalog collections and files; app access without admin access.
  - **Public:** read-only, with the permission filter `status = published` on `bouquets` (and on contents and
    junction rows through their bouquet) and a field allowlist.
- **Dev data:** a dev-only seed script (`directus/scripts/seed.mjs`, `npm run cms:seed`) signs in as the admin
  from env and loads 4 colors, 4 occasions and 5 bouquets (one draft, one sold out). The scripts use plain
  `fetch` through a small client in `directus/scripts/client.mjs`, so no dependency is added.
- **Tests:** `npm run cms:test` runs `directus/tests/` with the Node test runner against the local Directus.
- **Images:** Directus local storage on a Docker volume; S3-compatible storage later needs a config change only.
- Update `architecture.md` to describe the Directus component, the data flow and the owner workflow.

## Out of Scope

- The site's catalog pages (`browse`, `filters`, `product-page`).
- Shared TypeScript types for the catalog (they move to `browse`).
- NestJS checkout, price recompute and stock decrement.
- Production hosting and deployment of Directus.
- S3 storage, translations / Hebrew content, and real bouquet data from the owner.

## Standards Applied

- [global/git-workflow](../../../../../../standards/global/git-workflow.md) — branch naming, commit style, small PRs
- [global/tech-stack](../../../../../../standards/global/tech-stack.md) — PostgreSQL, TypeScript

## Changelog

| Date | Author | Type | Change | Ref |
|---|---|---|---|---|
| 2026-11-29 | barizbiski | created | Initial shaping | — |
| 2026-11-29 | barizbiski | change | Implementation: Directus in its own `cms` Postgres schema (a snapshot apply would delete `public` tables otherwise); snapshot at `directus/schema/snapshot.yaml`; roles/permissions via `access.mjs`; plain `fetch` instead of `@directus/sdk`; public reads image files by id (metadata only), AC4 reworded; Covers extended with package.json cms:* scripts and schema `cms` | T1–T12 |
