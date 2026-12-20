# Razorpay Integration Guide (₹199 One-Time Lifetime Access)

Bizora never uses mock payment approvals or exposes secret keys in frontend code.

## Flow Architecture
1. Authenticated user clicks **Pay ₹199 One-Time with Razorpay** in **Dashboard → Settings**.
2. Frontend invokes `create-razorpay-order` Edge Function.
3. Edge Function checks `account_entitlements` to block duplicate lifetime purchases, creates a ₹199 (`19900` paise) order via Razorpay API, and inserts a `created` row in `payments`.
4. Razorpay Checkout opens in the browser using only the public `key_id`.
5. On completion, frontend invokes `verify-razorpay-payment` Edge Function.
6. Server computes HMAC-SHA256 of `order_id|payment_id` with `RAZORPAY_KEY_SECRET`, compares in constant time, marks payment `captured`, and upserts `account_entitlements.has_lifetime_access = true`.
7. Razorpay webhook (`razorpay-webhook`) provides backup server-to-server verification for `payment.captured`, `order.paid`, and `payment.failed`.

## Webhook Configuration in Razorpay Dashboard
1. Go to **Razorpay Dashboard → Settings → Webhooks**.
2. Add URL: `https://YOUR_PROJECT_REF.supabase.co/functions/v1/razorpay-webhook`
3. Set a strong secret and save the exact value in Supabase as `RAZORPAY_WEBHOOK_SECRET`.
4. Subscribe to events: `payment.captured`, `order.paid`, `payment.failed`.

## Required Owner Credentials
- Merchant account KYC & bank details configured in Razorpay Dashboard
- `RAZORPAY_KEY_ID` (test or live)
- `RAZORPAY_KEY_SECRET` (secret — Supabase Edge Functions only)
- `RAZORPAY_WEBHOOK_SECRET` (secret — Supabase Edge Functions only)
