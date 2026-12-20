# Setup & Production Build Instructions

## 1. Prerequisites
- Node.js 18+ and npm
- A Supabase project (https://supabase.com)
- A Razorpay merchant account (with KYC/bank setup completed for live payments; test mode works for development)

## 2. Install Dependencies
```bash
npm install
```

## 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Populate:
- `VITE_SUPABASE_URL` — your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` — your Supabase anon/public key (safe for browser)
- `VITE_APP_URL` — e.g. `http://localhost:5173` in dev, `https://bizora.app` in production
- `VITE_BIZORA_BASE_DOMAIN` — your platform root domain for subdomains & DNS instructions
- `VITE_RAZORPAY_KEY_ID` — your Razorpay **public** Key ID (`rzp_test_...` or `rzp_live_...`)

Never put `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, or `RAZORPAY_WEBHOOK_SECRET` in `.env` with a `VITE_` prefix.

## 4. Deploy Supabase Edge Functions & Secrets
```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF

npx supabase secrets set \
  RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID \
  RAZORPAY_KEY_SECRET=YOUR_KEY_SECRET \
  RAZORPAY_WEBHOOK_SECRET=YOUR_WEBHOOK_SECRET \
  ALLOWED_ORIGIN=https://your-bizora-domain.com \
  BIZORA_DNS_TARGET=cname.your-bizora-domain.com

npx supabase functions deploy create-razorpay-order
npx supabase functions deploy verify-razorpay-payment
npx supabase functions deploy razorpay-webhook
npx supabase functions deploy verify-custom-domain
npx supabase functions deploy track-analytics-event
```

## 5. Run Development Server & Production Build
```bash
npm run dev
npm run typecheck
npm run build
npm run preview
```
Deploy the generated `dist/` folder to Vercel, Netlify, or Cloudflare Pages with SPA fallback routing (`/* -> /index.html`).
