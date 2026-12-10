# Zeecity catalogue reconstruction

## What can be recovered

The old PHP repository contains uploaded image assets, but it does not contain the old MySQL product rows or a SQL export. Original product prices, SKUs and stock counts cannot be reconstructed reliably from GitHub alone.

The catalogue is therefore a clean rebuild, not a recovered copy of the old store.

## Existing image assets

The supplied `Zeecity image.zip` contains product-named image files. The build extracts them into `public/products/` automatically. On the first visit to Admin → Products, the existing catalogue list is seeded into Firestore as unpublished drafts with local or referenced image paths, zero price and zero stock.

Do not infer product size, ingredients, selling prices, stock quantity or product claims from filenames alone. Confirm the exact product and variant before publishing.

## Catalogue structure

The store starts with five canonical categories: Face Cream, Kids Cream, Body Lotion, Soap and Hair Care. The categories API creates these documents in Firestore on first use.

## Product record required before publishing

For every sellable item, confirm the exact product name and brand, size/variant, selling price in NGN, physically counted stock, and at least one image matching the exact product and variant. Keep records unpublished until all details are checked.

Do not publish generic editorial beauty imagery as if it were a photograph of a specific branded product. Review image-provider terms and secure permission to use third-party product images commercially.

## Safe catalogue setup

1. Configure Firebase Authentication and Firestore.
2. Register and verify the administrator account specified by `ADMIN_EMAIL`.
3. Open Admin → Products. The five canonical categories and existing catalogue drafts are initialized automatically.
4. Enter each product's confirmed price and physical stock.
5. Keep products unpublished until all product information is checked.
6. Publish only products that are ready to sell.

No old customer accounts, password hashes, orders, payment records or other personal data are imported.
