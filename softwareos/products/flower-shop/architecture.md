# Architecture

## Components

- **Web client** — React SPA (Vite), English-only for MVP (build i18n-ready for later Hebrew/RTL): guided questionnaire, bouquet catalog with filters, product pages, build-your-own, cart, auth (sign up / log in), checkout with delivery details.
- **API server** — NestJS (on Express) REST/JSON API: questionnaire recommendations, build-your-own pricing, auth/accounts, cart/orders, checkout, payment integration, stock decrement.
- **Catalog CMS** — Directus (Docker, `directus/`): owns the ready-made bouquet catalog (bouquets, prices, stock, colors, occasions, contents, images) and serves it to the web client through its REST API under a read-only public role. Also the owner's MVP admin: the owner manages the catalog and restocks in the Directus admin (Owner role). Schema versioned as `directus/schema/snapshot.yaml`; roles and permissions in `directus/scripts/access.mjs`.
- **Database** — PostgreSQL, one database `flower_shop` with two schemas: `public` (node-pg-migrate: users, sessions, orders with per-order recipient and delivery details) and `cms` (Directus: its system tables and the catalog collections). Neither tool touches the other's schema.
- **Recommendation logic** — rule-based (no LLM in MVP): maps occasion + budget + color to suitable bouquets, or to a starting stem mix within budget.
- **Payment provider** — external (TBD), used by checkout.

## Data Flow

- Web client → API server over HTTP (REST/JSON) for auth, cart and checkout.
- Web client → Directus over HTTP (REST/JSON) for the catalog: published bouquets only, read-only, CORS limited to the web origin. Images from Directus `/assets/<id>` with on-the-fly resizing.
- API server → PostgreSQL for its own data (`public`). At checkout it reads price and stock from `cms.bouquets`.
- Checkout requires an authenticated user. On successful payment: API server confirms with the payment provider → creates the order → decrements stock in `cms.bouquets` in the same transaction.
- Restocking and catalog edits: the owner uses the Directus admin.

## Environments

TBD

## Gotchas

- Inventory: stock must be re-checked at payment time — two customers can try to buy the last stems at once; the decrement must be atomic and refuse oversell.
- Inventory: a ready-made bouquet is stocked as its own unit (not by stem recipe); build-your-own stems have separate stock.
- Pricing: a product's price might change after the customer adds it to the cart — recompute on the server at checkout.
- Delivery: a customer might select a delivery date or address outside what can be delivered.
- Build-your-own: when started from the questionnaire, the mix must not exceed the customer's budget — enforce server-side.
- Directus: it must only ever see the `cms` schema (`DB_SEARCH_PATH=cms`). Applying a schema snapshot where it can see other tables deletes them. Never create catalog tables with node-pg-migrate, or Directus tables in `public`.
- Directus: backend test databases (`flower_test_*`) are built by node-pg-migrate only and have no `cms` schema — tests that need catalog data must create it.
