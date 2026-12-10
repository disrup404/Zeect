# Firestore migration audit

This branch is based on `infra/firebase-foundation`. It is deliberately isolated from `main`; no production traffic or live data is changed here.

## Existing application dependencies confirmed

The application is still Prisma/PostgreSQL-backed. The following files were inspected on the Firebase foundation branch:

- `src/lib/prisma.ts`: singleton Prisma client.
- `src/lib/auth.ts`: signed seven-day JWT session; each request reloads the user from PostgreSQL.
- `src/app/api/auth/login/route.ts`: bcrypt password lookup and session creation.
- `src/app/api/auth/register/route.ts`: creates a PostgreSQL user and immediately signs them in.
- `src/app/api/auth/me/route.ts` and `src/app/api/auth/logout/route.ts`: session endpoints.
- `src/app/api/products/route.ts` and `src/app/api/categories/route.ts`: public catalogue endpoints.
- `src/app/api/admin/products/route.ts` and `src/app/api/admin/products/[id]/route.ts`: product management and inventory adjustments.
- `src/app/api/admin/orders/route.ts`, `src/app/api/admin/orders/[id]/route.ts`, and `src/app/api/admin/overview/route.ts`: admin order operations and dashboard.
- `src/app/api/account/orders/route.ts`: customer order history.
- `src/app/api/checkout/route.ts`: creates orders, reserves inventory, and initializes Paystack.
- `src/app/api/payments/verify/route.ts` and `src/app/api/paystack/webhook/route.ts`: Paystack verification and webhook fulfillment.
- `src/app/api/cron/expire-orders/route.ts`: releases expired inventory reservations.
- `src/lib/fulfill-payment.ts`: idempotent payment fulfillment in a serializable SQL transaction.
- `src/lib/paystack.ts`: server-side Paystack verification and webhook signature validation.
- `src/lib/catalogue.ts`: current static storefront catalogue fallback.
- `prisma/schema.prisma`: relational models for users, addresses, categories, products, images, inventory movements, orders, payments, coupons, redemptions, reviews and store settings.
- `prisma/seed.ts` and `prisma/seed-catalogue.ts`: current SQL seed scripts.

The Firebase SDK and Admin SDK foundation exists, but none of these live application flows has been switched to Firestore yet.

## Migration decisions

1. Firebase Authentication becomes the sole password and email-verification authority. Do not copy bcrypt hashes or legacy customer records.
2. Firestore Admin SDK is used only in server-side modules. The existing deny-all client rules remain in place.
3. Public catalogue reads, admin catalogue writes, customer authentication, checkout, payment fulfillment, order history, admin order operations, inventory expiry, coupons, reviews and store settings must all be migrated before PostgreSQL/Prisma can be removed.
4. Paystack remains the payment provider. The browser callback is not proof of payment. Both callback and webhook must verify with Paystack and compare reference, amount and currency to the stored order.
5. Inventory reservation, payment settlement and reservation expiry must be transaction-safe and idempotent in Firestore. A duplicate webhook must never decrement stock twice.
6. Admin role assignment must be restricted to a trusted server-side provisioning process. A customer must never be able to set their own role.
7. Product images remain in `public/products` for this migration. Firebase Storage is not required.
8. The five storefront departments are Face Cream, Kids Cream, Body Lotion, Soap and Hair Care. The current Prisma seed's generic categories must not be copied into Firestore.

## Proposed Firestore collections

- `users/{uid}`: name, normalized email, phone, role, active status, timestamps. Passwords are not stored here.
- `categories/{slug}`: name, slug, description, image URL, active flag, sort order.
- `products/{productId}`: category slug, name, slug, SKU, descriptions, prices in integer kobo, stock and reserved quantities, publication flags, image array, timestamps.
- `orders/{orderId}`: order number, optional Firebase UID, customer and shipping snapshots, item snapshots, totals in integer kobo, currency, order/payment status, reservation expiry and timestamps.
- `payments/{reference}`: order ID, Paystack reference, amount in kobo, currency, status, provider transaction ID, verification snapshot and timestamps.
- `inventoryMovements/{movementId}`: product ID, movement type, quantity delta, note, order/reference ID, timestamp.
- `coupons/{couponId}` and `couponRedemptions/{redemptionId}`: discount definition and redemption ledger.
- `reviews/{reviewId}`: product ID, Firebase UID, rating, content, moderation state and timestamp.
- `storeSettings/{key}`: shipping and store configuration.

Use deterministic IDs for categories and payment references. Preserve order item and shipping snapshots so later product/customer edits do not rewrite old receipts.

## Blocking implementation work

- Connect Firebase Authentication to the existing account UI, including registration, login, logout, session-cookie exchange, email verification and password reset.
- Replace every Prisma-backed API and server query with Firestore repositories.
- Rebuild the SQL serializable transaction logic for Firestore transactions, including stock checks and idempotent fulfillment.
- Convert seed scripts into safe Firestore catalogue seeding, retaining unpublished/zero-stock behavior until actual prices and stock are confirmed.
- Remove Prisma schema, generated client, scripts and PostgreSQL environment requirements only after no runtime or build-time references remain.
- Add Firestore emulator tests for authorization, inventory races, payment retries and reservation expiry.
- Run type-check, lint, production build and Paystack test-mode end-to-end tests before merge.

## Current status

Audit only. No application runtime has been redirected to Firestore in this commit. Do not merge this branch or change the production host yet.
