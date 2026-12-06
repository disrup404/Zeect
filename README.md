# Zeecity Cosmetics

A full redevelopment of the Zeecity Cosmetics storefront and commerce platform.

## Technology
- Next.js App Router + React + TypeScript
- PostgreSQL + Prisma ORM
- Paystack hosted checkout for NGN payments (cards, bank transfer, USSD and other enabled channels)
- Product catalogue with multiple product image URLs
- Vercel-compatible deployment

## Database hosting recommendation

Use managed PostgreSQL on Neon for this project. The application already uses PostgreSQL through Prisma, so Neon works without changing the data model. Neon scales compute to zero while idle rather than pausing an inactive free project, and offers pooled connection strings for serverless deployments. Free-tier quotas still apply, so monitor compute and storage and move to a paid usage tier when real store traffic requires it.

Create separate Neon projects or isolated branches for Preview and Production. Never point Preview deployments at the live customer database. Use Neon's pooled connection string for the Vercel runtime as `DATABASE_URL`; keep a direct (non-pooled) connection string as `DIRECT_URL` for schema migrations. Add `directUrl = env("DIRECT_URL")` to the Prisma datasource when wiring up the Neon credentials. Back up the production database regularly and test a restore before launch.

In Vercel, add database credentials separately under Settings → Environment Variables for Preview and Production. Add the Paystack test credentials only to Preview and live credentials only to Production. A variable change applies to new deployments, so redeploy after changing it.

## Development setup
1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env` and provide a PostgreSQL connection string.
3. Install dependencies with `npm install`.
4. Generate the Prisma client: `npm run db:generate`.
5. Apply the checked-in PostgreSQL migration and seed categories: `npm run db:setup`.
6. Provision the first administrator using `ADMIN_EMAIL`, `ADMIN_PASSWORD` (14+ characters), and `ADMIN_NAME`, then run `npm run db:seed-admin`.
7. Start the app with `npm run dev`.

## Environment variables
Configure `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, `CRON_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PAYSTACK_SECRET_KEY`, and `PAYSTACK_WEBHOOK_SECRET`. Never commit real secrets. Set `SHIPPING_FEE_KOBO` and `NEXT_PUBLIC_SHIPPING_FEE_KOBO` to the same delivery fee in kobo.

## Paystack setup
1. Add the Preview/test `PAYSTACK_SECRET_KEY` to Vercel Preview and the live key to Production only when ready to launch.
2. Generate a Paystack webhook signing secret under Dashboard → Developers → API configuration. Add it as `PAYSTACK_WEBHOOK_SECRET` in the matching Vercel environment. Test and live signing secrets are different.
3. Set the webhook URL in Paystack to `https://YOUR_DOMAIN/api/paystack/webhook` for each matching environment.
4. Enable the payment channels on the Paystack dashboard that the store should accept. The hosted checkout lets customers select the enabled options.
5. Use Paystack test mode first. Complete a test checkout, confirm the order changes to Processing, and confirm the webhook receives `charge.success`. Do not use live keys until test mode and order fulfilment have been checked.

The checkout is initialized on the server using the order total from PostgreSQL. The browser is redirected to Paystack's hosted checkout. The callback and webhook both verify the transaction with Paystack; amount, currency, reference and status must match before stock is decremented. Webhook processing is idempotent. The timestamped `Paystack-Signature` header is validated with the webhook signing secret; the legacy `x-paystack-signature` header remains supported during transition.

## Catalogue reconstruction

See [CATALOGUE-REBUILD.md](./CATALOGUE-REBUILD.md) for the safe rebuild plan and product information required before publishing. GitHub contains some image uploads, but not the old MySQL product rows. Do not treat the new catalogue as a recovered copy of the old one.

## Legacy product import
The old PHP project reads products from its MySQL `products` table at runtime. Those rows are not stored in the Git repository, so they cannot be imported from GitHub alone. Export only the product catalogue (not users, password hashes, orders or payment data) as JSON with these fields:
`name`, `category`, `description`, `price`, and optionally `image`.
Save the array as `legacy-products.json` in the project root, then run `npm run db:import-legacy` against the new PostgreSQL database. The importer creates catalogue products as unpublished drafts with zero stock so the store never promises inventory that has not been counted. It attaches a relevant category-specific image set, and keeps an existing legacy image URL when one is supplied. Review stock, prices and images in Admin before publishing.

## Commerce invariants
- Product prices and totals are integer kobo values; never trust client-submitted prices.
- Inventory is reserved transactionally for 30 minutes at checkout. Configure an external scheduler to call `/api/cron/expire-orders` every 15 minutes with `Authorization: Bearer <CRON_SECRET>` before accepting real orders. Vercel Hobby does not support schedules more frequent than once per day.
- Payment success must be confirmed server-side with Paystack before an order is marked paid.
- Do not decrement stock from a browser redirect. Reserve/decrement stock transactionally after verified payment, with duplicate-event protection.
- Admin accounts are provisioned securely; there is no public admin registration.
- Customer and admin routes enforce authorization on the server.

## Authentication and account security

The current implementation stores customer records in PostgreSQL, hashes passwords with bcrypt, and issues a signed seven-day session in an HttpOnly, Secure-in-production, SameSite=Lax cookie. The server re-checks the account and role in PostgreSQL on authenticated requests. Public registration creates customer accounts only; administrators are provisioned separately using the admin seed script.

Before launch, complete rate limiting for login/registration, email verification, password reset, session revocation/logout-all-devices, and security testing. Do not migrate old passwords or customer accounts. Customers can create new accounts on the rebuilt store.

## Data policy
This is a clean redevelopment. No customer accounts, passwords, order history, payment records, or other personal data from the legacy PHP application will be migrated. Product catalogue data only will be imported.

## Initial administrator
Set a strong `ADMIN_PASSWORD` of at least 14 characters and run `npm run db:seed-admin` once against the production database. Sign in at `/account`; admin accounts are sent to `/admin`. Store credentials securely and remove temporary provisioning variables after setup.

## Release status
This branch is an implementation workspace, not a production release. Do not point the live domain at it until database, authentication, payment, shipping, admin workflows, accessibility, and mobile testing are complete.
