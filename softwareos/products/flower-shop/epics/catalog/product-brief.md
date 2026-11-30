# Bouquet Catalog — Product Brief

> Epic: epic.md · Product: ../../mission.md

## Goals

Customers who already know flowers, or know what they want, have no way to browse the shop's
ready-made bouquets. This epic gives them traditional browsing, the second of the product's three
ways to shop:

- A browsable catalog of florist-designed ready-made bouquets.
- Narrowing the catalog by budget and by color.
- A product page with enough detail to choose with confidence: images, price, what's inside, and
  which occasions it suits.
- The owner manages catalog content (bouquets, prices, stock, images) themselves, without a developer.

## User Stories

- As a shopper, I can browse all ready-made bouquets so I can see what the shop offers.
- As a shopper, I can filter by a budget range so I only see bouquets I can afford.
- As a shopper, I can filter by color so I find bouquets that match my taste or the occasion.
- As a shopper, I can open a bouquet's product page to see its images, price, contents and suitable occasions.
- As a shopper, I can see when a bouquet is sold out, so I don't try to buy something unavailable.
- As the owner, I can add and edit bouquets, their images, prices and stock in an admin interface,
  so the catalog stays current without a developer.

## Success Criteria

- The catalog lists every published bouquet.
- Budget (fixed price ranges) and color filters can be combined, and the selected filters are kept
  in the URL (shareable, survive refresh).
- The product page shows images, price, contents and suitable occasions.
- A bouquet with stock 0 is shown with a "Sold out" label and cannot be purchased.
- The catalog and product pages work without logging in.
- A change the owner makes in the admin appears on the site without a deploy.

## Out of Scope

- Add to cart (Shopping Cart epic).
- Occasion filter — occasion is chosen only in the guided questionnaire.
- Orders and sales dashboard (Phase 2 admin dashboard).
- Product reviews, wishlist, search.
- Hebrew / RTL content.
