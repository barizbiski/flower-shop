# Directus — bouquet catalog CMS

Directus holds the catalog: bouquets, colors, occasions, bouquet contents and images. The owner manages
them in the Directus admin, and the web client reads published content from the Directus REST API.
NestJS keeps auth, cart and checkout.

## Table ownership

Directus and node-pg-migrate share the `flower_shop` database but **never touch each other's tables**:

| Postgres schema | Owned by | Tables |
|---|---|---|
| `public` | node-pg-migrate (`apps/backend/src/db/migrations/`) | `users`, `sessions`, `pgmigrations` (and future orders) |
| `cms` | Directus (`directus/schema/snapshot.yaml`) | `directus_*`, `bouquets`, `bouquet_contents`, `colors`, `occasions`, `bouquets_colors`, `bouquets_occasions`, `bouquets_files` |

Directus runs with `DB_SEARCH_PATH=cms`, so it only sees `cms`. This matters: a Directus snapshot
applied to a database where it can see other tables would **delete** them. Never point Directus at
`public`, and never create or change catalog tables with a node-pg-migrate migration. Code in NestJS
that needs the catalog (e.g. checkout) reads `cms.bouquets`.

## Start

```bash
docker compose up -d
```

- **What starts:** Postgres, then the one-off `cms-schema` service (creates the `cms` schema), then Directus.
- **Admin UI:** http://localhost:8055
- **First admin:** created on the very first start from `DIRECTUS_ADMIN_EMAIL` / `DIRECTUS_ADMIN_PASSWORD` (local
  defaults in `docker-compose.yml`; set real values in a root `.env`, see `.env.example`). Changing them later
  doesn't change the existing admin. Change that one in the admin UI.

Then, once per fresh database:

```bash
npm run cms:apply    # create the catalog collections from the snapshot
npm run cms:access   # Owner role + public read permissions
npm run cms:seed     # optional: the demo catalog (18 bouquets + one hidden draft, one sold out)
npm run cms:images   # optional: load the bouquet photos from directus/images/ (run after cms:seed)
```

All four are safe to re-run.

## Create the owner's user

1. In the admin, go to **User Directory → Create item**.
2. Enter the owner's email and a password, and set **Role: Owner**.

The Owner role can create, edit and delete bouquets, colors, occasions and contents, and can upload images.
It can't change the schema, settings, roles, permissions or other users.

## Changing the catalog schema

1. Change collections or fields in the admin, signed in as an admin.
2. Run `npm run cms:snapshot`. This writes `directus/schema/snapshot.yaml`.
3. Commit the snapshot. Teammates run `npm run cms:apply` to get the change.

Roles and permissions aren't part of the snapshot. Change them in `directus/scripts/access.mjs` and run
`npm run cms:access`.

## What the public can see

Unauthenticated requests are read-only:

- **`bouquets`:** only `status = published`, and only these fields: `id`, `slug`, `name`, `description`,
  `price`, `stock`, `cover_image`, `gallery`, `colors`, `occasions`, `contents`, `sort`.
- **`bouquet_contents` and the junction collections:** only rows of published bouquets.
- **`colors`, `occasions`:** all rows.
- **Files:** readable by id with display metadata only. That's needed for `/assets/<id>`. Only the owner
  uploads files, and all uploads are catalog images.

The site shows **Sold out** when `stock` is 0.

## Images

Images are stored on the `directus_uploads` Docker volume, so they survive container restarts. They're served from
`/assets/<id>` with on-the-fly transforms, e.g. `/assets/<id>?width=400`. Moving to S3-compatible storage
later needs only `STORAGE_*` configuration.

The dev bouquet photos are kept in the repo under [`images/`](images/README.md), one folder per bouquet slug
(`cover.jpg` → cover, other files → gallery). `npm run cms:images` uploads new files into the Directus folder
`repo-images` and links them, but only to bouquets whose cover or gallery is still empty, so a photo changed in
the admin is never overwritten. To add a photo: drop it into `images/<slug>/` and run `npm run cms:images`.

## Tests

```bash
npm run cms:test
```

Runs against the local Directus. The tests check what the public and the Owner role can and can't do.
They apply the access rules and the dev seed first, and clean up the test Owner user afterwards.
