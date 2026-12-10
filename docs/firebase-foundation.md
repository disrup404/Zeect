# Zeecity Firebase foundation

This commit adds Firebase SDK configuration and Firestore security scaffolding. It does **not** switch the live application from Prisma/PostgreSQL to Firestore yet. Existing routes continue using Prisma until the database migration is implemented and tested.

## Firebase project

Create a dedicated Firebase project for Zeecity. Do not reuse the Jane Android Firebase project.

1. Open the Firebase Console and create a project named Zeecity (or another available project ID).
2. Add a Web app to the project.
3. Enable **Authentication > Sign-in method > Email/Password**.
4. Enable **Firestore Database** in production mode. Choose a region close to the customers and application users where practical. Firestore location cannot be changed after creation.
5. In Authentication settings, add the eventual Netlify production domain and local development domain to Authorized domains.
6. Configure the email verification template and sender details before enabling customer registration.
7. Do not create a public service-account key unless needed for the deployment environment. If a key is used, store it only as a server-side secret.

A separate Firebase project isolates Zeecity customers, orders, authentication and billing from Jane.

## Environment variables

Public web-app configuration (safe to expose in browser):

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` (optional)
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` (optional; product images currently remain in `public/products`)
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` (optional; Google Analytics measurement ID, if Analytics is enabled)

Server-only Admin SDK configuration:

- `FIREBASE_PROJECT_ID`
- `FIREBASE_SERVICE_ACCOUNT_JSON` — the complete service-account JSON on one line, stored as a deployment secret. Never use a `NEXT_PUBLIC_` prefix.
- Alternatively, use Application Default Credentials where the hosting platform supports them.

Never commit service-account JSON, private keys, Firebase Admin credentials, customer records or real environment files.

## Firestore access model

The initial `firestore.rules` denies all direct browser reads and writes. The application will access Firestore through Next.js server routes using Firebase Admin SDK. Admin SDK requests bypass Firestore client rules, so every server route must authenticate the caller, authorize the role, validate input and enforce ownership.

Do not loosen these rules just to make a page work. If a future feature needs direct client reads, add narrowly scoped rules and tests for that exact collection.

## Initial collection design

The planned Firestore model will use document IDs and denormalized snapshots rather than SQL joins:

- `users/{uid}` — profile, role, account status and contact details; Firebase Authentication owns passwords and email verification.
- `categories/{categoryId}` — canonical storefront departments and display order.
- `products/{productId}` — category ID/slug, product details, price in kobo, stock/reserved quantities, publication flags and image metadata.
- `orders/{orderId}` — customer and shipping snapshots, item snapshots, totals, order/payment status and reservation expiry.
- `payments/{reference}` — Paystack reference, amount, currency, status and verification metadata.
- `inventoryMovements/{movementId}` — auditable stock changes.
- `coupons/{couponId}` and `couponRedemptions/{redemptionId}` — discounts and usage.
- `reviews/{reviewId}` — customer reviews and moderation state.
- `storeSettings/{key}` — shipping and store configuration.

The exact schema and indexes will be finalized against the existing API and admin screens before the Prisma layer is removed.

## Payment and inventory requirements

Paystack remains the payment provider. A browser redirect is not proof of payment. The server must verify the transaction with Paystack, compare reference/amount/currency against the stored order, and fulfill it exactly once. Order creation, stock reservation, payment fulfillment and reservation expiry must use Firestore transactions or equivalent idempotent operations. Never decrement stock twice when Paystack retries a webhook.

## Migration sequence

1. Create the dedicated Firebase project and provide its web configuration and server credential through secrets.
2. Implement and test Firestore repositories against the existing product, account, admin, checkout, payment and order APIs.
3. Move authentication to Firebase Authentication, require verified email, and assign admin privileges only through a trusted server-side process.
4. Seed the five canonical categories and product catalogue after confirming actual prices and stock.
5. Test Paystack test-mode checkout, webhook retries, failed payments, expired reservations and concurrent stock purchases.
6. Deploy a staging build on Netlify and run the full smoke test.
7. Only then switch production traffic and remove the old Prisma/PostgreSQL configuration.

## Local setup

Install dependencies with `npm install`, copy `.env.example` to `.env.local`, and fill in the Firebase web configuration. The existing application still requires its current database configuration until the migration is complete.
