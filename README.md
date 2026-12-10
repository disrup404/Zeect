# Zeecity Cosmetics

Zeecity is a Next.js storefront and commerce platform for the Zeecity Cosmetics store.

## Technology

- Next.js App Router, React and TypeScript
- Firebase Authentication for customer accounts and email verification
- Cloud Firestore for products, categories, customer profiles, orders, payments and inventory movements
- Firebase Admin SDK for server-side data access and authorization
- Paystack hosted checkout for NGN payments
- Product images served from the repository under `public/products`

There is no PostgreSQL database or Prisma ORM in the application.

## Firebase setup

1. Open the Zeecity Firebase project: `zeecity-98e72`.
2. Enable Authentication > Sign-in method > Email/Password.
3. Enable Cloud Firestore. The configured database region is `europe-west2`.
4. In Authentication > Settings > Authorized domains, add localhost for development and the Netlify production domain.
5. Configure the email verification template and sender.
6. Create a Firebase service account for the server-side Admin SDK. Store its complete JSON only in the hosting provider's encrypted environment variables.

Firestore client rules intentionally deny direct reads and writes. The Next.js server accesses Firestore with Firebase Admin and checks customer ownership or admin privileges on every protected route.

## Environment variables

Copy `.env.example` to `.env.local` for local development.

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_SERVICE_ACCOUNT_JSON` - complete service-account JSON, server-side secret only
- `ADMIN_EMAIL` - email address authorized for the store administrator role
- `APP_URL` - canonical application URL
- `CRON_SECRET` - long random secret for the order-expiry endpoint
- `SHIPPING_FEE_KOBO` and `NEXT_PUBLIC_SHIPPING_FEE_KOBO` - same delivery fee in kobo
- `PAYSTACK_SECRET_KEY`
- `PAYSTACK_WEBHOOK_SECRET`

Never commit service-account JSON, Paystack keys, or real environment files. Do not prefix private credentials with `NEXT_PUBLIC_`.

## Local development

1. Install Node.js 20.9 or newer.
2. Install dependencies with `npm install`.
3. Create `.env.local` and configure Firebase and Paystack test credentials.
4. Run `npm run dev`.

The production build runs `node scripts/prepare-product-images.mjs && next build`. It does not connect to Firebase or require production secrets during build.

## Authentication and admin access

Customers create accounts with Firebase Authentication. Zeecity sends an email verification message and does not establish an application session until the email is verified. Passwords are managed by Firebase Authentication and are never stored in Firestore.

Set `ADMIN_EMAIL` to the exact administrator email. Register that address through the normal account form and verify it. On the first successful verified sign-in, the server grants the admin custom claim and creates the administrator profile. Do not allow a client to assign its own role.

## Firestore collections

- `users/{uid}` - profile, role, active status and timestamps
- `categories/{categoryId}` - category name, slug, display order and active status
- `products/{productId}` - product details, category snapshot, integer-kobo prices, stock/reserved quantities and image metadata
- `orders/{orderId}` - customer and delivery snapshots, item snapshots, totals, payment status and reservation expiry
- `payments/{paystackReference}` - Paystack reference, order ID, amount, currency and verification status
- `inventoryMovements/{movementId}` - auditable stock changes

The category API seeds the five canonical categories on first use: Face Cream, Kids Cream, Body Lotion, Soap and Hair Care. Products should only be published after their selling prices and physical stock are confirmed. No prices or inventory are fabricated.

## Paystack and order fulfilment

1. Configure test credentials first. Use live credentials only after successful end-to-end testing.
2. Set the Paystack webhook URL to `https://YOUR_DOMAIN/api/paystack/webhook`.
3. Configure a scheduler to call `/api/cron/expire-orders` every 15 minutes with `Authorization: Bearer <CRON_SECRET>`.
4. Test a complete hosted checkout, payment verification, webhook retry, failed payment and expired reservation.

The server calculates prices from Firestore, reserves stock transactionally for 30 minutes, and verifies every successful payment directly with Paystack. A browser redirect alone never marks an order paid. Payment fulfillment is idempotent so webhook retries cannot decrement stock twice.

## Data migration policy

This is a clean redevelopment. Do not migrate old customer accounts, password hashes, orders, payment records or other personal data. Product catalogue entries can be recreated as unpublished drafts, then reviewed for accurate prices, images and counted stock before publication. Existing product images remain in `public/products`.

## Deployment

Deploy the repository to Netlify using the Next.js runtime/plugin. Add the Firebase public configuration, Firebase Admin service-account JSON, admin email, Paystack secrets, shipping fee and cron secret in the Netlify site's environment variables. Deploy a staging build and complete the checkout and admin smoke tests before switching the production domain.
