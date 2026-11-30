# QA Report — Images — demo bouquet images from the repo into Directus

> Spec: spec.md
> Date: 2026-11-30 · QA by: barizbiski · Mode: setup
> Verdict: PASS WITH NOTES

## Acceptance Criteria

| AC | Criterion | Result | Evidence |
|---|---|---|---|
| AC1 | 18 slug folders with the demo's `cover.jpg` | pass | `directus/images/` has 18 folders. Each holds a JPEG cover (520×520), copied from the canvas `IMG` assets. Checked visually: `sunshine-party` matches its description. |
| AC2 | Seed creates the demo's 18 bouquets, 6 colors and 9 occasions; sky-blue sold out; draft hidden | pass | `npm run cms:seed` → "6 colors, 9 occasions, 19 bouquets". `seed.mjs:134` (sky-blue `stock: 0`), `seed.mjs:159` (draft). Public API returns 18 bouquets. Test "lists published bouquets only" passes. |
| AC3 | Re-seed adds nothing; legacy slugs removed | pass | First run "removed 9 legacy sample items" (`seed.mjs:167-191`). Second run "(0 new)". `/items/colors` and `/items/occasions` list only the demo slugs. |
| AC4 | `cms:images` uploads once into `repo-images` and links cover and gallery | pass | Run → "18 uploaded… Linked 18 covers" (`images.mjs:14`, `:49`). Gallery linking checked by hand with a temporary `velvet-rose/1.jpg` → "Linked … 1 galleries". |
| AC5 | Re-run uploads nothing and changes no links | pass | Second run → "0 uploaded, 18 already in Directus. Linked 0 covers… kept 18 existing covers". |
| AC6 | Existing cover or gallery kept; unknown slug warned and skipped | pass | Swapped the velvet-rose cover to another file, then ran the sync. The swapped cover stayed (`images.mjs:80`, `:84`). The `zz-no-such-bouquet` folder gave a warning and was skipped (`images.mjs:69`). The state was restored afterwards. |
| AC7 | `/bouquets` shows the 18 photos; filters work | pass | Dev server: "Showing 18 bouquets". All 18 `<img>` load from `/assets/<id>?format=webp&width=640` (200 `image/webp`). Sky Blue shows "Sold out". `?color=red` shows 2 and `?budget=250` shows 8, matching the demo prices and colors. The color chips show the demo names. |
| AC8 | `cms:test` passes with demo slugs | pass | `npm run cms:test` → 17 passed, 0 failed. |

## Checks Run

- build: `npm run build` — pass
- lint: none configured (no lint script or ESLint in the repo) — skipped
- typecheck: `npm run typecheck` — pass
- tests: `npm test` (workspaces) — pass (5 + 5 test files). `npm run cms:test` — pass (17/17).
- syntax: `node --check` on `images.mjs` and `seed.mjs` — pass

## Issues Found

(none)

## Notes

- **Manual verification only:** the test mode is `none`, so AC4 (gallery path), AC5 and AC6 were checked by hand against the local Directus, not by automated tests.
- **No PR yet:** there is no `> PR:` in `tasks.md`, and `gh` is not installed, so open PRs could not be checked.
- **Open TODO before production, image rights:** the photos come from the demo canvas and their original source and license aren't recorded. Confirm they may be used, or replace them with the owner's photos.
- **Pre-existing console 401:** the page logs a 401 from `/api/auth/refresh` when nobody is signed in. This is unrelated to this spec.
- **No step confirmation:** QA ran without a separate confirmation step because the target spec was named explicitly.
