# Zeecity Cosmetics launch checklist

The code is prepared for deployment, but the store is not live until the external accounts and credentials below are configured and the release checks pass.

## 1. Provision the database

Create a managed PostgreSQL database in a region close to the application runtime. Copy its pooled/runtime connection string into `DATABASE_URL`. Keep the direct connection string available if the provider requires it for migrations.

From a trusted terminal, with the production `.env` loaded:

```bash
npm install
npm run db:generate
npm run db:setup
```

This applies the checked-in initial migration and creates the five starter categories. It does not import any legacy customer or order data.

## 2. Provision the first administrator

Set these variables temporarily in the terminal environment:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` (at least 14 characters; use a unique password)
- `ADMIN_NAME`

Then run:

```bash
npm run db:seed-admin
```

Sign in at `/account`. The application sends administrator accounts to `/admin`. Store the password securely and remove the temporary admin variables from deployment settings after provisioning.

## 3. Configure application secrets

Set the following in the production hosting dashboard:

- `DATABASE_URL`: managed PostgreSQL connection string.
- `AUTH_SECRET`: a random secret of at least 32 characters. Generate with `openssl rand -base64 48`.
- `APP_URL`: the final HTTPS domain, with no trailing slash.
- `CRON_SECRET`: a separate random secret. Generate with `openssl rand -base64 32`.
- `PAYSTACK_SECRET_KEY`: the correct Paystack test key for staging, then the live secret key after live verification.
- `SHIPPING_FEE_KOBO` and `NEXT_PUBLIC_SHIPPING_FEE_KOBO`: the same flat delivery fee in kobo. Use `0` only if delivery is genuinely free.

Never place the Paystack secret, database credentials, or authentication secret in source code or a public repository.

## 4. Configure Paystack

In the Paystack dashboard, register the production webhook URL:

```
https://YOUR_DOMAIN/api/paystack/webhook
```

Use the matching test/live secret key in the deployment environment. Test successful payments, failed payments, duplicate webhook delivery, invalid signatures, amount mismatch, and abandoned checkout before enabling live payments.

The browser return page is `/checkout/verify`; it is not trusted as proof of payment. The server verifies every transaction with Paystack before fulfilling an order.

## 5. Configure scheduled reservation cleanup

The application exposes `/api/cron/expire-orders`, protected by `CRON_SECRET`. The checked-in Vercel schedule calls it every 15 minutes. Deploy on a Vercel plan that permits that frequency, or configure an external scheduler to call the same endpoint with:

```
Authorization: Bearer YOUR_CRON_SECRET
```

## 6. Prepare the catalogue

No old user data, products, or order history are migrated. Create fresh product records from the admin dashboard, confirm each product's price and SKU, add approved product image URLs, set opening stock, and publish only products that are ready to sell.

Direct cloud image uploads are not connected yet; product images are currently entered as URLs. Use image assets you own or have permission to use.

## 7. Final release checks

- Verify registration, sign-in, sign-out, and administrator-only access.
- Verify product availability and stock reservation under simultaneous checkout attempts.
- Verify Paystack success, failure, webhook retry, and duplicate event handling.
- Verify that paid orders reduce inventory exactly once.
- Verify cancellation and 30-minute reservation expiry release reserved stock.
- Verify order status progression and customer tracking visibility.
- Confirm delivery fee, delivery coverage, returns policy, privacy policy, terms, business contact details, and customer support process.
- Test on Android mobile, desktop, slow connections, and current browsers.
- Confirm domain DNS, HTTPS, canonical URL, sitemap, robots, and production error monitoring.

Do not switch the live domain or advertise the store as accepting orders until these checks are complete.
