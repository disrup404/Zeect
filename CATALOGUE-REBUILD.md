# Zeecity catalogue reconstruction

## What can be recovered

The old PHP repository contains uploaded image assets, but it does not contain the old MySQL product rows or a SQL export. Original product prices, SKUs and stock counts cannot be reconstructed reliably from GitHub alone.

The catalogue is therefore a clean rebuild, not a recovered copy of the old store.

## Existing image assets

The supplied `Zeecity image.zip` contains product-named image files. The build extracts them into `public/products/` automatically. These images can be used when creating product records in the Firestore-backed Admin → Products screen.

Do not infer product size, ingredients, selling prices, stock quantity or product claims from filenames alone. Confirm the exact product and variant before publishing.

## Catalogue structure

The store starts with five canonical categories:

- Face Cream
- Kids Cream
- Body Lotion
- Soap
- Hair Care

The categories API creates these documents in Firestore on first use. Additional categories can be introduced through a reviewed admin workflow when that capability is added.

## Product record required before publishing

For every sellable item, confirm:

- Exact product name and brand as printed on the packaging.
- Size, volume and variant.
- Selling price in NGN.
- Physical stock quantity actually available.
- At least one image matching the exact product and variant.
- Whether the item is active and available for sale.

Do not publish generic editorial beauty imagery as if it were a photograph of a specific branded product. Review image-provider terms and secure permission to use third-party product images commercially.

## Safe catalogue setup

1. Configure Firebase Authentication and Firestore.
2. Register and verify the administrator account specified by `ADMIN_EMAIL`.
3. Open Admin → Products. The five canonical categories are initialized automatically.
4. Create each product with its confirmed price, SKU, approved image and counted stock.
5. Keep products unpublished until all product information is checked.
6. Publish only products that are ready to sell.

No old customer accounts, password hashes, orders, payment records or other personal data are imported. Do not recreate old accounts or copy password hashes into Firebase.
