# Zeecity Cosmetics

A full redevelopment of the Zeecity Cosmetics storefront and commerce platform.

## Technology
- Next.js App Router + React + TypeScript
- PostgreSQL + Prisma ORM
- Paystack for NGN payments
- Product catalogue with managed image URLs (direct cloud uploads remain to be connected)
- Vercel-compatible deployment

## Development setup
1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env` and provide a PostgreSQL connection string.
3. Install dependencies with `npm install`.
4. Generate the Prisma client: `npm run db:generate`.
5. Apply the checked-in PostgreSQL migration and seed categories: `npm run db:setup`.
7. Provision the first administrator using `ADMIN_EMAIL`, `ADMIN_PASSWORD` (14+ characters), and `ADMIN_NAME`, then run `npm run db:seed-admin`.
8. Start the app with `npm run dev`.

## Environment variables
See `.env.example`. Configure `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, `CRON_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `PAYSTACK_SECRET_KEY` before release. Never commit a real `.env`, Paystack secret, database password, or cloud-storage secret. Set `SHIPPING_FEE_KOBO` and `NEXT_PUBLIC_SHIPPING_FEE_KOBO` to the same delivery fee in kobo; they default to zero until delivery pricing is decided.

## Commerce invariants
- Product prices and totals are integer kobo values; never trust client-submitted prices.
- Inventory is reserved transactionally for 30 minutes at checkout. The protected `/api/cron/expire-orders` endpoint releases expired unpaid reservations. Configure an external scheduler to call it every 15 minutes with `Authorization: Bearer <CRON_SECRET>` before accepting real orders. Vercel Hobby does not support schedules more frequent than once per day, so its built-in cron is intentionally not configured in this branch.
- Payment success must be confirmed server-side with Paystack before an order is marked paid.
- Verify reference, amount, currency and successful status; make webhook processing idempotent.
- Do not decrement stock from a browser redirect. Reserve/decrement stock transactionally after verified payment, with duplicate-event protection.
- Admin accounts must be provisioned securely; there is no public admin registration.
- Customer and admin routes must enforce authorization on the server, not only in the UI.

## Data policy
This is a clean redevelopment. No customer accounts, passwords, order history, payment records, or other personal data from the legacy PHP application will be migrated. Product information and product imagery will be recreated or re-uploaded as fresh catalogue content after review.

## Initial administrator

There is no public admin registration. Set a strong `ADMIN_PASSWORD` of at least 14 characters and run `npm run db:seed-admin` once against the production database. Then sign in at `/account`; admin accounts are sent to `/admin`. Store the credentials in a password manager and remove the temporary provisioning variables after setup.

## Release status
The current branch is an implementation workspace, not a production release. Do not point the live domain at it until database, authentication, payment, shipping, admin workflows, accessibility, and mobile testing are complete.
