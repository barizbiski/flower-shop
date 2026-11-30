# References for Images

## Related Specs

- **[Related]** [2026-11-29-cms-setup](../2026-11-29-cms-setup/spec.md) — overlaps on `directus/**`; kept
  separate because cms-setup owns the Directus install, schema, roles and storage, while this spec only adds
  image content, the image sync script and the demo seed data on top of them.
- **[Related]** [2026-11-29-browse](../2026-11-29-browse/spec.md) — its `BouquetCard` already renders
  `cover_image` through `assetUrl()`, so the images show without frontend changes.

## Visuals

- **Demo canvas "Flower by Event":** https://claude.ai/artifact/PdKd3SZELharkGgtHa5MwM, artboard
  "Catalog – Ready-made bouquets" (`Bouquets`). Its `BQ` list is the source of the 18 bouquets and its `IMG`
  map holds the uploaded photo of each.

| demo id | slug | demo id | slug |
|---|---|---|---|
| wed1 | ivory-vow | love1 | rose-romance |
| wed2 | garden-lily | love2 | lime-and-cream |
| wed3 | cloud-nine | love3 | velvet-rose |
| fun1 | gentle-iris | boy1 | little-prince |
| fun2 | peaceful-light | boy2 | baby-blue |
| fun3 | in-remembrance | boy3 | sky-blue |
| bday1 | sunshine-party | girl1 | pink-gerbera-joy |
| bday2 | happy-mix | girl2 | blush-hydrangea |
| bday3 | confetti | girl3 | sweet-petals |

## Similar Implementations

### Dev seed

- **Location:** `directus/scripts/seed.mjs`
- **Relevance:** the catalog data this spec replaces.
- **Key patterns:** idempotent upsert by slug, relations created inline (`colors_id`, `occasions_id`, `contents`).

### Access script and client

- **Location:** `directus/scripts/access.mjs`, `directus/scripts/client.mjs`
- **Relevance:** the sync script follows the same shape: admin sign-in via `connect()`, plain `fetch`, safe to re-run.
