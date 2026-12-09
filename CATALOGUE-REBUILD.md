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
6. Kids & baby care — baby wash, shampoo, lotions, gentle skin care and age-appropriate sun protection.

## First reconstructed catalogue batch
The supplier screenshots were reviewed. Repeated screenshots were treated as duplicates. The following products were identifiable enough to create unpublished drafts with matched product imagery:

- NIVEA UV Super Water Gel SPF 50 PA+++ (140 g)
- Olay Tone Brightening Vitamin C Body Wash (591 ml)
- Olay Vitamin C Brightening Body Lotion (502 ml)
- PanOxyl Acne Creamy Wash, 4% benzoyl peroxide (170 g)
- COSRX Advanced Snail 96 Mucin Power Essence (100 ml)
- Face Facts Ceramide Moisturising Gel Cream (50 ml)
- Revox B77 JUST Glycolic Acid 7% Exfoliating Toner (250 ml)
- Dove Pistachio Cream & Magnolia Shower Gel (500 ml)
- Dove Body Love Essential Care Body Lotion (400 ml)

Kids & baby care starter suggestions, clearly not confirmed from the supplier screenshots:
- Johnson's Baby Head-To-Toe Wash & Shampoo (800 ml)
- Johnson's Baby Mineral Sunscreen SPF 30 (88 ml)

The seeder creates these as unpublished drafts with zero price and zero stock. This is deliberate: supplier screenshots do not prove current availability, the store's actual selling price, or stock quantity. Confirm those details before publishing. The Johnson's items are starter suggestions only; do not treat them as stock on hand until Zeecity confirms they are being sourced.

Some screenshot labels were too unclear to identify confidently, including several whitening creams/lotions and assorted jars. Those have not been guessed into the catalogue.

## Newly supplied Zeecity image batch

The new `Zeecity image.zip` contains 30 individual, product-named image files. The build extracts them into `public/products/` automatically, and the `db:seed-uploaded-images` seeder creates matching unpublished catalogue drafts with local image paths. Product names follow the supplied filenames; the seeder deliberately does not infer sizes, ingredients, selling prices, stock, or product claims. One filename explicitly says the brand is unknown, and that uncertainty is preserved in the draft name. The image files are used on the home/category discovery sections and as the corresponding draft product images.

Run `npm run db:seed-uploaded-images` after the database is configured. Existing product prices and stock are not overwritten by this image seeder. New drafts start with zero price and stock and remain unpublished until reviewed.

## Product record required before publishing
For every sellable item, confirm:
- Exact product name and brand as printed on the packaging.
- Size/volume/variant (for example, 250 ml or shade 03).
- Selling price in NGN.
- Physical stock quantity actually available.
- At least one image that matches the exact product and variant.
- Whether the item is active and available for sale.

Do not publish generic editorial beauty imagery as if it were a photograph of a specific branded product. Category imagery can be used for banners and collection cards; individual product cards need accurate product photos. Review image-provider terms and secure permission to use third-party product images commercially before launch.

## Safe import procedure
1. Ensure the new PostgreSQL database is configured.
2. Run `npm run db:seed` to create/update the store categories.
3. Run `npm run db:seed-uploaded-images` to create/update unpublished drafts using the 30 newly supplied local product images.
4. Open Admin → Products, enter the confirmed selling price and physical stock for each product, save, and publish only after checking the product image and variant.
5. If an old backup becomes available, export only the legacy `products` table. Do not export users, password hashes, orders, payment records or other personal data.
6. Convert the product export to `legacy-products.json` using the field names documented in README, then run `npm run db:import-legacy`.

The importer and catalogue seeder create unpublished products. Review every name, image, price and category in Admin. Do not invent prices or claim suggested products were part of the old store.
