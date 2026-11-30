# Tasks — Images

> Epic: catalog
> Spec: 2026-11-30-images
> Branch: feat/catalog/images

## Demo images

- [ ] T1 Pull the 18 demo canvas images into directus/images/<slug>/cover.jpg
- [ ] T2 directus/images/README.md: folder layout, cover/gallery rule, formats, source, no-overwrite

## Demo catalog seed

- [ ] T3 seed.mjs: demo colors (6) and occasions (9)
- [ ] T4 seed.mjs: 18 demo bouquets (contents from stems, sky-blue sold out, keep spring-draft)
- [ ] T5 seed.mjs: remove legacy sample bouquets/colors/occasions by slug

## Sync script

- [ ] T6 client.mjs: upload(path, fields) multipart helper
- [ ] T7 directus/scripts/images.mjs: folder repo-images, upload-once, link cover/gallery only when empty, summary
- [ ] T8 package.json: cms:images script

## Docs & existing tests

- [ ] T9 directus/README.md: Images section and run order
- [ ] T10 public-access.test.mjs: point existing tests at demo slugs

## Verification

- [ ] T11 Run QA against acceptance criteria (qa skill)
