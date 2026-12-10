# Zeecity Cosmetics launch checklist

The application uses Firebase Authentication and Cloud Firestore. Do not configure PostgreSQL, Prisma, or database connection strings.

## 1. Configure Firebase

- Confirm Firebase project ID: `zeecity-98e72`.
- Enable Authentication > Email/Password.
- Enable Cloud Firestore (region `europe-west2`).
- Add localhost and the Netlify production hostname to Authentication authorized domains.
- Configure the email verification template and sender.
- Create a Firebase service account and store the complete JSON in Netlify as the private `FIREBASE_SERVICE_ACCOUNT_JSON` variable.

## 2. Configure the administrator

Set `ADMIN_EMAIL` to the administrator's exact email address. Register through the normal Zeecity account form, verify that email, then sign in. The server grants the admin custom claim on verified sign-in. Never grant admin access from browser-submitted role data.

## 3. Configure deployment secrets

Set the Firebase public configuration variables from `.env.example`, plus:

- `FIREBASE_PROJECT_ID` and `FIREBASE_SERVICE_ACCOUNT_JSON`
- `ADMIN_EMAIL`
- `APP_URL` to the final HTTPS domain
- `CRON_SECRET` to a long random secret
- `PAYSTACK_SECRET_KEY` and `PAYSTACK_WEBHOOK_SECRET`
- `SHIPPING_FEE_KOBO` and `NEXT_PUBLIC_SHIPPING_FEE_KOBO` to the same delivery fee in kobo

Never put Firebase service-account JSON or Paystack secrets in source code or public variables.

## 4. Configure Paystack

Register the webhook URL:

```
https://YOUR_DOMAIN/api/paystack/webhook
```

Use test credentials first. Test successful payments, failed payments, duplicate webhook delivery, invalid signatures, amount mismatch and abandoned checkout. The browser return page is not proof of payment; the server verifies each transaction with Paystack.

## 5. Configure reservation cleanup

The application exposes `/api/cron/expire-orders`, protected by `CRON_SECRET`. Configure an external scheduler to call it every 15 minutes with:

```
Authorization: Bearer YOUR_CRON_SECRET
```

## 6. Prepare the catalogue

The categories API creates the five standard departments on first use. The first visit to Admin → Products seeds the supplied catalogue images as unpublished Firestore drafts with zero price and zero stock. This preserves the existing catalogue without inventing selling prices or inventory. Confirm each product name, image, selling price, SKU and physically counted stock. Keep products unpublished until reviewed.

Existing product images remain in `public/products`. No customer accounts, passwords, orders or payment data from the legacy system are migrated.

## 7. Release checks

- Verify registration, email verification, sign-in and sign-out.
- Verify customer access is restricted to that customer's own orders.
- Verify admin-only product, order and overview routes.
- Verify product publishing and stock adjustment.
- Verify simultaneous checkout attempts cannot oversell inventory.
- Verify Paystack success, failure, webhook retry and duplicate events.
- Verify paid orders decrement inventory exactly once.
- Verify cancellation and 30-minute reservation expiry release reserved stock.
- Verify order status progression and customer tracking visibility.
- Confirm shipping fee, delivery coverage, returns policy, privacy policy, terms and support details.
- Test on Android mobile, desktop, slow connections and current browsers.

Do not switch the live domain or advertise the store as accepting orders until these checks pass.
