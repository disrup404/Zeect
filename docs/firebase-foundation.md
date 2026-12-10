# Zeecity Firebase implementation

Zeecity now uses Firebase Authentication and Cloud Firestore in its application code. PostgreSQL and Prisma have been removed from the runtime, build scripts and dependency list.

## Firebase project

- Project ID: `zeecity-98e72`
- Firestore region: `europe-west2`
- Authentication: Email/Password
- Web app configuration is stored in `.env.example`.

Add localhost and the Netlify production hostname to Firebase Authentication's authorized domains. Configure the verification email template before opening customer registration.

## Server credentials

The server uses Firebase Admin SDK. Set `FIREBASE_PROJECT_ID` and `FIREBASE_SERVICE_ACCOUNT_JSON` in the hosting environment. The latter must contain the complete service-account JSON and must remain a private server-side secret. Never paste it into source code or a public issue.

## Authentication

The account form creates credentials with Firebase Authentication, sends an email verification message and signs out the new account. A customer can establish the Zeecity HttpOnly session only after Firebase reports the email as verified. The server validates ID tokens and issues revocable Firebase session cookies.

Set `ADMIN_EMAIL` to the administrator's exact email. Register and verify that address through the normal account flow. On verified sign-in, the server grants the Firebase custom claim `admin: true`. The client cannot assign admin privileges.

## Firestore collections

- `users/{uid}`: customer profile, role and account status
- `categories/{categoryId}`: canonical departments and sort order
- `products/{productId}`: catalogue data, image metadata, price in kobo and stock counts
- `orders/{orderId}`: customer/delivery snapshots, item snapshots, totals and status
- `payments/{paystackReference}`: payment reference, order link and verification data
- `inventoryMovements/{movementId}`: stock adjustment history

The categories API creates the five standard categories on first use. Product prices and stock must be confirmed in the admin dashboard before publishing.

## Security model

Firestore client rules deny all direct client access. Application routes use the Admin SDK and enforce authentication, admin authorization and customer order ownership. Firebase Authentication owns passwords and verification state; passwords are not copied into Firestore.

## Paystack and inventory

Paystack remains the hosted payment provider. Checkout loads trusted prices from Firestore and reserves stock inside a Firestore transaction for 30 minutes. Payment verification and webhook processing call Paystack's verification API, compare reference, amount and currency, and fulfill an order once. Failed and expired reservations release stock transactionally.

Set `PAYSTACK_SECRET_KEY`, `PAYSTACK_WEBHOOK_SECRET`, `SHIPPING_FEE_KOBO`, `NEXT_PUBLIC_SHIPPING_FEE_KOBO`, `APP_URL` and `CRON_SECRET`. Configure a scheduler to call `/api/cron/expire-orders` every 15 minutes with the bearer cron secret.

## Deployment checklist

1. Enable Email/Password authentication and verify the sender configuration.
2. Add localhost and the deployed hostname to authorized domains.
3. Store Firebase Admin service-account JSON in Netlify's private environment variables.
4. Set the administrator email and Paystack test credentials.
5. Set shipping fee values in kobo. Keep the public and server values identical.
6. Deploy a staging build and test registration, verification, login, admin access, product editing, checkout, Paystack callback/webhook, inventory updates and order history.
7. Switch to live Paystack credentials only after the full test passes.

No old customer accounts, passwords, orders or payment data are migrated. Existing product images remain in the repository. Do not publish catalogue products until their actual prices and stock have been confirmed.
