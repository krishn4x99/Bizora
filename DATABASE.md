# Database & RLS Setup Instructions

## Applying the Migration
Run the complete SQL schema in `supabase/migrations/20260101000000_init_bizora_schema.sql`:

### Option A: Supabase CLI
```bash
npx supabase db push
```

### Option B: Supabase Dashboard SQL Editor
1. Open your Supabase project -> **SQL Editor**.
2. Paste the full contents of `supabase/migrations/20260101000000_init_bizora_schema.sql`.
3. Click **Run**.

## Tables Provisioned
- `profiles` (auto-created on Auth signup)
- `account_entitlements` (read-only to users; mutated strictly via service-role Edge Functions)
- `payments` (unique order/payment IDs, enforced ₹199 / 19900 paise constraint)
- `businesses` (no business-count limit)
- `business_memberships` (team permission foundation)
- `website_settings` (unique subdomain & custom domain verification token)
- `menu_categories` & `menu_items`
- `customers`
- `bookings` (unique partial index preventing conflicting `Confirmed` slots + trigger blocking past inserts)
- `enquiries`
- `invoices` & `invoice_items`
- `analytics_events`
- `contact_messages`

## Storage Bucket
Creates public-read bucket `bizora-assets` (5 MB limit, PNG/JPEG/WebP/SVG) where authenticated users can only write/modify/delete inside their own `{auth.uid()}/` prefix.
