# Tasks — Images

> Epic: catalog
> Spec: 2026-11-30-images
> Branch: feat/catalog/images

## Demo images

- [x] T1 Pull the 18 demo canvas images into directus/images/<slug>/cover.jpg
- [x] T2 directus/images/README.md: folder layout, cover/gallery rule, formats, source, no-overwrite

## Demo catalog seed

- [x] T3 seed.mjs: demo colors (6) and occasions (9)
- [x] T4 seed.mjs: 18 demo bouquets (contents from stems, sky-blue sold out, keep spring-draft)
- [x] T5 seed.mjs: remove legacy sample bouquets/colors/occasions by slug

## Sync script

- [x] T6 client.mjs: upload(path, fields) multipart helper
- [x] T7 directus/scripts/images.mjs: folder repo-images, upload-once, link cover/gallery only when empty, summary
- [x] T8 package.json: cms:images script

## Docs & existing tests

- [x] T9 directus/README.md: Images section and run order
- [x] T10 public-access.test.mjs: point existing tests at demo slugs

## Verification

- [ ] T11 Run QA against acceptance criteria (qa skill)
