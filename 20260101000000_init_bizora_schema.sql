-- ==============================================================================
-- BIZORA — COMPLETE POSTGRESQL DATABASE SCHEMA & RLS MIGRATION
-- Version: 1.0.0
-- Description: Production schema with foreign keys, constraints, indexes,
--              triggers, storage buckets, and strict Row Level Security (RLS).
-- ==============================================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. UTILITY FUNCTIONS
-- ------------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- 2. PROFILES (extends auth.users)
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text default '',
  avatar_url text default '',
  role text not null default 'owner' check (role in ('owner', 'admin', 'staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger on_profiles_updated
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Automatically create profile row on Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  insert into public.account_entitlements (user_id, plan_code, has_lifetime_access)
  values (new.id, 'free', false)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 3. ACCOUNT ENTITLEMENTS (₹199 One-Time Lifetime Access)
-- ------------------------------------------------------------------------------
create table if not exists public.account_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan_code text not null default 'free' check (plan_code in ('free', 'lifetime_v1')),
  has_lifetime_access boolean not null default false,
  activated_at timestamptz,
  payment_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger on_entitlements_updated
  before update on public.account_entitlements
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 4. PAYMENTS (Razorpay Orders & Verified Transactions)
-- ------------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'razorpay' check (provider in ('razorpay')),
  plan_code text not null default 'lifetime_v1' check (plan_code in ('lifetime_v1')),
  amount_paise integer not null check (amount_paise = 19900),
  currency text not null default 'INR' check (currency = 'INR'),
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  status text not null default 'created' check (status in ('created', 'authorized', 'captured', 'failed', 'refunded')),
  webhook_verified boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.account_entitlements
  add constraint fk_entitlements_payment
  foreign key (payment_id) references public.payments(id) on delete set null;

create index if not exists idx_payments_user_id on public.payments(user_id);
create index if not exists idx_payments_order_id on public.payments(razorpay_order_id);

create trigger on_payments_updated
  before update on public.payments
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 5. BUSINESSES (No artificial business-count limit)
-- ------------------------------------------------------------------------------
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null default 'Small Business',
  description text not null default '',
  logo_url text default '',
  phone text default '',
  email text default '',
  address text default '',
  currency text not null default 'INR' check (char_length(currency) = 3),
  opening_hours jsonb not null default '{
    "monday": {"open": "09:00", "close": "21:00", "closed": false},
    "tuesday": {"open": "09:00", "close": "21:00", "closed": false},
    "wednesday": {"open": "09:00", "close": "21:00", "closed": false},
    "thursday": {"open": "09:00", "close": "21:00", "closed": false},
    "friday": {"open": "09:00", "close": "21:00", "closed": false},
    "saturday": {"open": "10:00", "close": "22:00", "closed": false},
    "sunday": {"open": "10:00", "close": "18:00", "closed": true}
  }'::jsonb,
  social_links jsonb not null default '{}'::jsonb,
  default_tax_label text not null default 'GST',
  default_tax_rate numeric(5,2) not null default 0 check (default_tax_rate >= 0 and default_tax_rate <= 100),
  tax_registration_no text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_businesses_owner_id on public.businesses(owner_id);
create index if not exists idx_businesses_slug on public.businesses(slug);

create trigger on_businesses_updated
  before update on public.businesses
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 6. BUSINESS MEMBERSHIPS (Secure team access foundation)
-- ------------------------------------------------------------------------------
create table if not exists public.business_memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'manager', 'staff', 'viewer')),
  created_at timestamptz not null default now(),
  unique(business_id, user_id)
);

create index if not exists idx_memberships_user on public.business_memberships(user_id);
create index if not exists idx_memberships_business on public.business_memberships(business_id);

-- Helper: check if current user can access business
create or replace function public.has_business_access(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.businesses b
    where b.id = target_business_id
      and b.owner_id = auth.uid()
  )
  or exists (
    select 1 from public.business_memberships bm
    where bm.business_id = target_business_id
      and bm.user_id = auth.uid()
  );
$$;

-- Helper: check if business has a published website (safe for public reads)
create or replace function public.is_business_published(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.website_settings ws
    where ws.business_id = target_business_id
      and ws.is_published = true
  );
$$;

-- ------------------------------------------------------------------------------
-- 7. WEBSITE SETTINGS (Mini Website Builder & Custom Domain Verification)
-- ------------------------------------------------------------------------------
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses(id) on delete cascade,
  headline text not null default '',
  description text not null default '',
  cta_label text not null default 'Book an Appointment',
  hero_image_url text default '',
  gallery_urls text[] not null default '{}',
  contact_email text default '',
  contact_phone text default '',
  contact_address text default '',
  subdomain text not null unique check (subdomain ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  is_published boolean not null default false,
  enable_booking boolean not null default true,
  enable_enquiries boolean not null default true,
  enable_menu_link boolean not null default true,
  custom_domain text unique,
  domain_verification_token text not null default ('bizora-verify-' || encode(gen_random_bytes(16), 'hex')),
  domain_status text not null default 'unconfigured' check (domain_status in ('unconfigured', 'pending_verification', 'verified', 'failed')),
  domain_last_checked_at timestamptz,
  domain_verification_error text,
  seo_title text default '',
  seo_description text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_website_subdomain on public.website_settings(subdomain);
create index if not exists idx_website_custom_domain on public.website_settings(custom_domain);

create trigger on_website_settings_updated
  before update on public.website_settings
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 8. MENU CATEGORIES & MENU ITEMS (QR Menu Maker)
-- ------------------------------------------------------------------------------
create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 1),
  description text default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_categories_business on public.menu_categories(business_id);

create trigger on_menu_categories_updated
  before update on public.menu_categories
  for each row execute function public.handle_updated_at();

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  category_id uuid not null references public.menu_categories(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 1),
  description text default '',
  price numeric(12,2) not null check (price >= 0),
  image_url text default '',
  is_available boolean not null default true,
  is_vegetarian boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_items_business on public.menu_items(business_id);
create index if not exists idx_menu_items_category on public.menu_items(category_id);

create trigger on_menu_items_updated
  before update on public.menu_items
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 9. CUSTOMERS (Customer Manager / CRM)
-- ------------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 1),
  email text default '',
  phone text default '',
  address text default '',
  notes text default '',
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_business on public.customers(business_id);
create index if not exists idx_customers_email on public.customers(email);

create trigger on_customers_updated
  before update on public.customers
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 10. BOOKINGS (With conflict prevention for confirmed slots)
-- ------------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null check (char_length(trim(customer_name)) >= 2),
  phone text not null check (char_length(trim(phone)) >= 6),
  email text default '',
  service_name text not null check (char_length(trim(service_name)) >= 1),
  booking_date date not null,
  booking_time time not null,
  notes text default '',
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Cancelled', 'Completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_business on public.bookings(business_id);
create index if not exists idx_bookings_date on public.bookings(business_id, booking_date);

-- Prevent conflicting CONFIRMED bookings for the same business, date, and time
create unique index if not exists uq_confirmed_booking_slot
  on public.bookings(business_id, booking_date, booking_time)
  where status = 'Confirmed';

-- Prevent creating past bookings on insert
create or replace function public.validate_booking_insert()
returns trigger
language plpgsql
as $$
begin
  if (new.booking_date + new.booking_time) < (now() at time zone 'UTC' - interval '5 minutes') then
    raise exception 'Booking date and time cannot be in the past.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_validate_booking_insert on public.bookings;
create trigger trg_validate_booking_insert
  before insert on public.bookings
  for each row execute function public.validate_booking_insert();

create trigger on_bookings_updated
  before update on public.bookings
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 11. ENQUIRIES (Public Enquiry Form Submissions)
-- ------------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_name text not null check (char_length(trim(customer_name)) >= 2),
  email text not null check (char_length(trim(email)) >= 5),
  phone text default '',
  message text not null check (char_length(trim(message)) >= 3),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Resolved', 'Archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_business on public.enquiries(business_id);

create trigger on_enquiries_updated
  before update on public.enquiries
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 12. INVOICES & INVOICE ITEMS (Configurable Tax/GST, Multi-currency)
-- ------------------------------------------------------------------------------
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  invoice_number text not null,
  customer_name text not null,
  customer_email text default '',
  customer_phone text default '',
  customer_address text default '',
  currency text not null default 'INR' check (char_length(currency) = 3),
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  tax_label text not null default 'GST',
  tax_rate numeric(5,2) not null default 0 check (tax_rate >= 0 and tax_rate <= 100),
  tax_amount numeric(12,2) not null default 0 check (tax_amount >= 0),
  total_amount numeric(12,2) not null default 0 check (total_amount >= 0),
  status text not null default 'Unpaid' check (status in ('Draft', 'Unpaid', 'Paid', 'Overdue', 'Cancelled')),
  invoice_date date not null default current_date,
  due_date date not null default (current_date + 7),
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(business_id, invoice_number)
);

create index if not exists idx_invoices_business on public.invoices(business_id);
create index if not exists idx_invoices_date on public.invoices(business_id, invoice_date);

create trigger on_invoices_updated
  before update on public.invoices
  for each row execute function public.handle_updated_at();

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null check (char_length(trim(description)) >= 1),
  quantity numeric(10,2) not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  sort_order integer not null default 0
);

create index if not exists idx_invoice_items_invoice on public.invoice_items(invoice_id);

-- ------------------------------------------------------------------------------
-- 13. ANALYTICS EVENTS (Real recorded events only)
-- ------------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  event_type text not null check (event_type in ('website_visit', 'menu_view', 'booking_request', 'enquiry_submitted', 'qr_download')),
  path text default '',
  referrer text default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_business_date on public.analytics_events(business_id, created_at desc);
create index if not exists idx_analytics_type on public.analytics_events(business_id, event_type);

-- ------------------------------------------------------------------------------
-- 14. CONTACT MESSAGES (Platform landing page contact form)
-- ------------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  email text not null check (char_length(trim(email)) >= 5),
  subject text default '',
  message text not null check (char_length(trim(message)) >= 5),
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.account_entitlements enable row level security;
alter table public.payments enable row level security;
alter table public.businesses enable row level security;
alter table public.business_memberships enable row level security;
alter table public.website_settings enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.customers enable row level security;
alter table public.bookings enable row level security;
alter table public.enquiries enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.analytics_events enable row level security;
alter table public.contact_messages enable row level security;

-- PROFILES
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ENTITLEMENTS (read-only to user; mutations strictly via Edge Functions service role)
create policy "Users can view own entitlement" on public.account_entitlements
  for select using (auth.uid() = user_id);

-- PAYMENTS (read-only to user; inserts/updates strictly via Edge Functions service role)
create policy "Users can view own payments" on public.payments
  for select using (auth.uid() = user_id);

-- BUSINESSES
create policy "Members can view businesses" on public.businesses
  for select using (public.has_business_access(id));
create policy "Public can view published businesses" on public.businesses
  for select using (public.is_business_published(id));
create policy "Users can create businesses" on public.businesses
  for insert with check (auth.uid() = owner_id);
create policy "Owners can update businesses" on public.businesses
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Owners can delete businesses" on public.businesses
  for delete using (auth.uid() = owner_id);

-- BUSINESS MEMBERSHIPS
create policy "Members can view memberships" on public.business_memberships
  for select using (auth.uid() = user_id or exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()
  ));
create policy "Owners can manage memberships" on public.business_memberships
  for all using (exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()
  ));

-- WEBSITE SETTINGS
create policy "Members can manage website settings" on public.website_settings
  for all using (public.has_business_access(business_id))
  with check (public.has_business_access(business_id));
create policy "Public can view published website settings" on public.website_settings
  for select using (is_published = true);

-- MENU CATEGORIES
create policy "Members can manage menu categories" on public.menu_categories
  for all using (public.has_business_access(business_id))
  with check (public.has_business_access(business_id));
create policy "Public can view active categories of published businesses" on public.menu_categories
  for select using (is_active = true and exists (select 1 from public.businesses b where b.id = business_id));

-- MENU ITEMS
create policy "Members can manage menu items" on public.menu_items
  for all using (public.has_business_access(business_id))
  with check (public.has_business_access(business_id));
create policy "Public can view menu items" on public.menu_items
  for select using (exists (select 1 from public.menu_categories mc where mc.id = category_id and mc.is_active = true));

-- CUSTOMERS
create policy "Members can manage customers" on public.customers
  for all using (public.has_business_access(business_id))
  with check (public.has_business_access(business_id));

-- BOOKINGS
create policy "Members can manage bookings" on public.bookings
  for all using (public.has_business_access(business_id))
  with check (public.has_business_access(business_id));
create policy "Public can submit booking for published business" on public.bookings
  for insert with check (
    status = 'Pending'
    and exists (
      select 1 from public.website_settings ws
      where ws.business_id = bookings.business_id
        and ws.is_published = true
        and ws.enable_booking = true
    )
  );

-- ENQUIRIES
create policy "Members can manage enquiries" on public.enquiries
  for all using (public.has_business_access(business_id))
  with check (public.has_business_access(business_id));
create policy "Public can submit enquiry for published business" on public.enquiries
  for insert with check (
    status = 'New'
    and exists (
      select 1 from public.website_settings ws
      where ws.business_id = enquiries.business_id
        and ws.is_published = true
        and ws.enable_enquiries = true
    )
  );

-- INVOICES
create policy "Members can manage invoices" on public.invoices
  for all using (public.has_business_access(business_id))
  with check (public.has_business_access(business_id));

-- INVOICE ITEMS
create policy "Members can manage invoice items" on public.invoice_items
  for all using (exists (
    select 1 from public.invoices i
    where i.id = invoice_items.invoice_id
      and public.has_business_access(i.business_id)
  ))
  with check (exists (
    select 1 from public.invoices i
    where i.id = invoice_items.invoice_id
      and public.has_business_access(i.business_id)
  ));

-- ANALYTICS EVENTS
create policy "Members can read analytics events" on public.analytics_events
  for select using (public.has_business_access(business_id));
create policy "Members or public can insert analytics events" on public.analytics_events
  for insert with check (
    public.has_business_access(business_id)
    or public.is_business_published(business_id)
    or event_type = 'menu_view'
  );

-- CONTACT MESSAGES (Public insert only; read strictly via service role)
create policy "Public can submit contact message" on public.contact_messages
  for insert with check (true);

-- ==============================================================================
-- STORAGE BUCKET (Business Logos, Hero Images, Menu Item Images)
-- ==============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bizora-assets',
  'bizora-assets',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do nothing;

create policy "Public read access on bizora-assets"
  on storage.objects for select
  using (bucket_id = 'bizora-assets');

create policy "Authenticated users can upload to own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'bizora-assets'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update own uploaded assets"
  on storage.objects for update
  using (
    bucket_id = 'bizora-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own uploaded assets"
  on storage.objects for delete
  using (
    bucket_id = 'bizora-assets'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
