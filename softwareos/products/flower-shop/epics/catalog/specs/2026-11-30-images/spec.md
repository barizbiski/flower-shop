# Images — demo bouquet images from the repo into Directus

> Epic: ../../epic.md
> Status: in-progress
> Branch: feat/catalog/images
> Covers: directus/images/**, directus/scripts/images.mjs, directus/scripts/seed.mjs (demo catalog data), package.json (cms:images)

## Overview

Bouquet images live in the repo under `directus/images/<bouquet-slug>/` and a manual sync script
(`npm run cms:images`) uploads them to Directus and links them to their bouquets. The dev seed is replaced
with the 18 bouquets of the "Flower by Event" demo canvas, and the images are the demo's own photos, so the
local catalog looks like the agreed design. Builds on `cms-setup` (schema, `cover_image`/`gallery`, storage,
public file access) and `browse` (cards already render `cover_image` via `/assets/<id>`); no frontend change.
Serves the brief's "owner manages images" by giving the catalog real images and a repeatable way to load them.

## Goals & User Stories

- As a developer, I clone the repo, run the cms scripts and see the demo catalog with real photos.
- As a developer, I add a photo by dropping a file into `directus/images/<slug>/` and running one command.
- As the owner, an image I replace in the Directus admin is not overwritten by the repo folder.

## Acceptance Criteria

1. AC1: `directus/images/` holds one folder per demo bouquet (18), named by bouquet slug, each with `cover.jpg` taken from the demo canvas.
2. AC2: `npm run cms:seed` creates the demo's 18 bouquets (name, price, description, colors, occasions, contents), its 6 colors and 9 occasions; `sky-blue` has stock 0 and `spring-draft` stays a hidden draft.
3. AC3: Re-running the seed adds nothing new and removes the previous sample bouquets/colors/occasions by their known slugs.
4. AC4: `npm run cms:images` uploads each repo image once into the Directus folder `repo-images`, sets `cover_image` from `cover.*` and the gallery from the other files.
5. AC5: Re-running `cms:images` uploads no duplicates and changes no links (summary shows only skips).
6. AC6: A bouquet whose cover or gallery is already set (e.g. replaced in the admin) is left unchanged; a folder with no matching bouquet is skipped with a warning.
7. AC7: `/bouquets` shows the 18 demo bouquets with their photos; budget and color filters work with the new colors.
8. AC8: `npm run cms:test` passes after the existing tests are pointed at demo slugs.

## Technical Approach

- **Images:** pull the 18 assets from the demo canvas (map `IMG` in `project/Bouquets.dc.html`) into
  `directus/images/<slug>/cover.jpg` (~40 KB each). `directus/images/README.md` documents layout
  (`cover.*` → cover, other files → gallery by name order; jpg/jpeg/png/webp), the source, and no-overwrite.
- **Seed (`directus/scripts/seed.mjs`):** COLORS from demo `COL` minus `any` (pastel, white, red, bright,
  warm, purple; hex = palette `a`, white uses `#8FB08A` so the swatch shows). OCCASIONS from demo `OCC`.
  BOUQUETS = demo `BQ` with slugs from names; contents from `stems` with quantities by size (quantity is
  required); `published`, stock 10; `sky-blue` stock 0; keep `spring-draft`. Delete legacy dev slugs
  (bouquets `classic-red-roses`, `pink-birthday-mix`, `white-welcome`, `sunny-thanks`; colors `pink`,
  `yellow`; occasions `romance`, `new-baby`, `thank-you`); all their relations cascade on delete.
  Still idempotent upsert by slug: bouquets are only created (admin edits survive a re-seed), while colors and
  occasions are refreshed so existing `red`/`white` take the demo names and swatches.
- **Sync (`directus/scripts/images.mjs`):** add `upload(path, fields)` to `client.mjs` (multipart via
  Node `FormData` + `Blob`, admin token). Ensure folder `repo-images`; key each file by title
  `<slug>/<filename>` within that folder to skip already-uploaded files; set `cover_image` only when null and
  `gallery: { create: [...] }` only when empty; warn on unknown slugs; print a summary.
  `package.json`: `cms:images` like `cms:seed`.
- **Tests:** no new automated tests (test mode none). Existing `directus/tests/public-access.test.mjs`
  slugs move to demo data: `classic-red-roses`→`velvet-rose`, `white-welcome`→`sky-blue`,
  `pink-birthday-mix`→`happy-mix`.
- **Docs:** `directus/README.md` "Images" section with the run order
  `cms:apply` → `cms:access` → `cms:seed` → `cms:images`.

## Out of Scope

- Running the sync automatically on `docker compose up`.
- Directus transform presets, `srcset`, any frontend change.
- Production storage (R2/S3) and Git LFS — open questions in the tech plan.
- Gallery on a product page (`product-page` spec).
- Real owner photos and data.

## Standards Applied

- [global/git-workflow](../../../../../../standards/global/git-workflow.md) — branch naming, commit style, small PRs.
- [global/tech-stack](../../../../../../standards/global/tech-stack.md) — scripts stay plain Node, no new deps.

## Changelog

| Date | Author | Type | Change | Ref |
|---|---|---|---|---|
| 2026-11-30 | barizbiski | created | Initial shaping | — |
| 2026-11-30 | barizbiski | change | Seed refreshes colors/occasions by slug (existing `red`/`white` kept old names otherwise) | T3 |
