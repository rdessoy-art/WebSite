---
name: add-product
description: Add or update a product on the merchandise page — image optimization, product card, Stripe payment link wiring. Use this whenever the user mentions new merch, a product for the shop, updating prices/sizes, or "add the new hoodie/cap/t-shirt", even if they only hand you a product photo — raw product images have shipped at 8–9 MB each and made the shop unusable on mobile, so images must go through this flow.
---

# Add a merchandise product

## The one hard rule: optimize the image first

Product photos arrive as 8–9 MB design-export PNGs. The merchandise page once carried ~49 MB of them. Before anything else, run the source image through the `optimize-image` skill (`tools/optimise_images.py`, original kept in `images-src/`): **WebP/AVIF, ≤200 KB per file, ~800 px on the long edge** (cards render ~400 px tall), lowercase-hyphenated name like `hoody-2026-front.webp`. Never commit the raw export.

## How purchases work here

Every buy button is a direct link to a Stripe-hosted payment page: `<a href="https://buy.stripe.com/...">`. There is no cart, no Stripe.js session, no server. **You cannot create these links** — they're made in the Stripe Dashboard (Products → Payment Links). If the user hasn't supplied one, ask for it (one link per product, or per size where sizes are separate links — sizes are normally chosen on the Stripe page). Never invent or placeholder a payment URL: a broken buy button costs real sales.

## Steps

1. Photos: originals into `images-src/`, then `python3 tools/optimise_images.py`.
2. In `merchandise.html` copy an existing `<article class="product">`. Set the photo, name, price, delivery and one plain sentence.
3. Options are radio buttons: `data-image` is the photo name, `data-buy` the Stripe link for that colour. Front and back views use `data-image` only. The Buy link must match the option marked `checked`.
4. To retire a product, remove its article. Ask before deleting photos.

## Verify

- `verify-site` skill: switch every option and check the photo and the Buy link both change.
- The Stripe page shows the right product and price.
- `python3 scripts/site-check.py`
