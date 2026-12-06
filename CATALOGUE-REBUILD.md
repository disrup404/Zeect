# Zeecity catalogue reconstruction

## What can be recovered
The old PHP repository contains uploaded image assets, but it does not contain the old MySQL product rows or a SQL export. The original product names, brands, prices, SKUs, and stock counts therefore cannot be reconstructed reliably from GitHub alone.

The new catalogue must be treated as a clean rebuild, not a recovered copy of the old catalogue.

## Catalogue structure
Use these top-level collections:
1. Skincare — cleansers, toners, serums, moisturisers, sunscreen, face masks.
2. Body care — body wash, soap, body lotion, body butter, scrubs, deodorant.
3. Hair care — shampoo, conditioner, treatments, styling products, hair oils.
4. Fragrance — perfumes, body mists, roll-ons and gift sets.
5. Makeup — foundation, concealer, powder, lipstick, mascara and tools.

## Product record required before publishing
For every sellable item, confirm:
- Exact product name and brand as printed on the packaging.
- Size/volume/variant (for example, 250 ml or shade 03).
- Selling price in NGN.
- Physical stock quantity actually available.
- At least one image that matches the exact product and variant.
- Whether the item is active and available for sale.

Do not publish generic editorial beauty imagery as if it were a photograph of a specific branded product. Category imagery can be used for banners and collection cards; individual product cards need accurate product photos.

## Safe import procedure
1. Export only the legacy `products` table if an old backup becomes available. Do not export users, password hashes, orders, payment records or other personal data.
2. Convert the product export to `legacy-products.json` using the field names documented in README.
3. Run `npm run db:import-legacy` against the new PostgreSQL database.
4. The importer creates unpublished products with zero stock. Review every name, image, price and category in Admin.
5. Count the physical stock, enter the confirmed quantities, and publish only after the product record is accurate.

If no legacy export can be recovered, create the catalogue from the physical products currently available for sale. Do not invent prices or claim suggested products were part of the old store.
