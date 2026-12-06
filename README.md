# Zeecity Cosmetics

A full redevelopment of the Zeecity Cosmetics storefront and commerce platform.

## Technology
- Next.js App Router + React + TypeScript
- PostgreSQL + Prisma ORM
- Paystack for NGN payments
- Managed image storage for product media
- Vercel-compatible deployment

## Development setup
1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env` and provide a PostgreSQL connection string.
3. Install dependencies with `npm install`.
4. Generate the Prisma client: `npm run db:generate`.
5. Apply the schema: `npm run db:push` (development only; use reviewed migrations for production).
6. Start the app with `npm run dev`.

## Environment variables
See `.env.example`. Never commit a real `.env`, Paystack secret, database password, or cloud-storage secret.

## Commerce invariants
- Product prices and totals are integer kobo values; never trust client-submitted prices.
- Payment success must be confirmed server-side with Paystack before an order is marked paid.
- Verify reference, amount, currency and successful status; make webhook processing idempotent.
- Do not decrement stock from a browser redirect. Reserve/decrement stock transactionally after verified payment, with duplicate-event protection.
- Admin accounts must be provisioned securely; there is no public admin registration.
- Customer and admin routes must enforce authorization on the server, not only in the UI.

## Data policy
This is a clean redevelopment. No customer accounts, passwords, order history, payment records, or other personal data from the legacy PHP application will be migrated. Product information and product imagery will be recreated or re-uploaded as fresh catalogue content after review.

## Release status
The current branch is an implementation workspace, not a production release. Do not point the live domain at it until database, authentication, payment, shipping, admin workflows, accessibility, and mobile testing are complete.
