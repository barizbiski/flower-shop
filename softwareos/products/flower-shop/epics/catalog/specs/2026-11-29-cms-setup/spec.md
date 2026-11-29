# CMS setup — Directus for the bouquet catalog

> Epic: ../../epic.md
> Status: shaped
> Branch: feat/catalog/cms-setup
> Covers: docker-compose.yml, directus/**, .env.example, Directus admin (:8055)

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
     plus colors, occasions and bouquet image files;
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
  - a pinned `directus/directus` 11.x image that depends on `db` and maps port 8055;
  - an uploads volume;
  - configuration through env: `DB_*` pointing at `db:5432/flower_shop`, `KEY`, `SECRET`,
    `ADMIN_EMAIL`/`ADMIN_PASSWORD`, `PUBLIC_URL`, `CORS_ENABLED`, `CORS_ORIGIN` and `STORAGE_LOCATIONS=local`.
- Build the schema in the admin, then export it with `directus schema snapshot` to `directus/snapshot.yaml`.
  Add npm scripts `cms:snapshot` and `cms:apply`, which run the CLI inside the container.
- Roles and policies:
  - **Owner:** CRUD on the catalog collections and file upload; no admin access.
  - **Public:** read-only, with the item permission filter `status = published` on `bouquets` and a field allowlist.
- **Table ownership:** Directus owns the catalog collections, and node-pg-migrate keeps `users`, `sessions` and
  `pgmigrations`. Those tables are never configured as Directus collections, and no non-admin role gets
  permissions on them.
- **Dev data:** a dev-only seed script (`directus/seed/`, using `@directus/sdk` with an admin token from env)
  loads a handful of sample colors, occasions and bouquets.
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
