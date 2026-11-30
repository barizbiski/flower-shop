# References for Browse — ready-made bouquet catalog page

## Related Specs

- **[Related]** [2026-11-29-cms-setup](../2026-11-29-cms-setup/spec.md) — browse reads the collections it
  defines and relies on its public policy (published bouquets only, field allowlist incl. `stock`);
  kept separate because cms-setup owns the CMS side and browse owns the web client.
- **[Considered]** [login-signup / 2026-11-24-login-logout](../../../login-signup/specs/2026-11-24-login-logout/spec.md)
  — owns `apps/frontend/src/components/layout/Header.tsx`; browse only adds a "Bouquets" nav link there,
  no ownership change.

## Visuals

- Design canvas: https://claude.ai/artifact/PdKd3SZELharkGgtHa5MwM — artboard
  "Catalog – Ready-made bouquets". Grid `repeat(auto-fill, minmax(270px, 1fr))`, gap 24px, white cards
  with a 22px radius and a soft border, square image area, names in DM Serif Display, price bold.
  Only the elements listed in spec.md are built; wishlist, gifts, cart, details, filters and the
  assistant shown there are not rendered until their specs implement them.

## Similar Implementations

### Auth feature folders

- **Location:** `apps/frontend/src/features/auth/login/`, `apps/frontend/src/features/auth/signup/`
- **Relevance:** the established feature layout in the web client.
- **Key patterns:** `*.api.ts`, `*.constants.ts`, `*.types.ts`, a page component plus smaller components.

### UI components

- **Location:** `apps/frontend/src/components/ui/` (`Heading`, `Alert`, `Card`), tokens in `apps/frontend/src/index.css`
- **Relevance:** headings, error state, and the colour/font tokens (`font-display`, `ink`, `muted`, `line-soft`, `wine`).

### Directus public access

- **Location:** `directus/scripts/access.mjs` (`PUBLIC_READ`)
- **Relevance:** the field allowlist the catalog query must stay within (`bouquets`, `bouquets_occasions`, `occasions`, `directus_files`).
