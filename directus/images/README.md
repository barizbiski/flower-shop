# Bouquet images

Bouquet photos, kept in the repo and loaded into Directus with `npm run cms:images`
(spec: `softwareos/products/flower-shop/epics/catalog/specs/2026-11-30-images`).

## Layout

```
directus/images/
  <bouquet-slug>/        # must match a bouquet's slug in Directus
    cover.jpg            # → the bouquet's cover_image
    1.jpg, 2.jpg, ...    # → the bouquet's gallery, in file-name order
```

- Formats: `.jpg`, `.jpeg`, `.png`, `.webp`.
- Keep files reasonably small (up to ~2000px and ~500 KB). Directus resizes them on request.
- A folder with no matching bouquet is skipped with a warning.

## How the sync behaves

- Each file is uploaded once, into the Directus folder `repo-images`, titled `<slug>/<file name>`.
  Re-running the script skips files that are already there.
- **The repo never overwrites Directus.** A bouquet's `cover_image` is set only when it is empty, and its
  gallery only when it has no images. A photo replaced in the Directus admin stays.
- To replace a repo image that's already linked, clear the bouquet's cover (or gallery) in the admin and run
  `npm run cms:images` again.

## Source

The 18 current images are the bouquet photos from the "Flower by Event" demo canvas
(https://claude.ai/artifact/PdKd3SZELharkGgtHa5MwM, artboard `Bouquets`), one per demo bouquet.
