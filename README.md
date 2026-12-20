# Bizora — Your Business. Simplified.

Complete full-stack business management SaaS platform built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Supabase** (PostgreSQL, Auth, Storage, RLS, Edge Functions), and **Razorpay**.

## Included Modules
- **Brand & Dark-Mode Design System**: Finalized 6-color palette (`#06141B`, `#11212D`, `#253745`, `#4A5C6A`, `#9BA8AB`, `#CCD0CF`), scalable split-B SVG monogram, responsive layout.
- **Public Marketing Site**: Landing page, Features, How Bizora Works, Pricing (₹199 one-time lifetime), FAQ, Contact form (persisted to Supabase).
- **Supabase Auth**: Signup with email verification, Login, Logout, Forgot Password, Password Reset, persistent sessions, protected routes.
- **Multi-Business Management**: Create, edit, delete (with confirmation), and switch between unlimited businesses.
- **Mini Website Builder**: Headline, description, branding, hero upload, publish/unpublish, `/site/:subdomain` public page, and real DNS custom domain verification.
- **QR Menu Maker**: Categories, items, images, availability toggles, real QR code generation (PNG, SVG, printable table card), `/menu/:slug` mobile menu.
- **Booking System**: Public booking form, past-date validation, database-level conflict prevention for confirmed slots, dashboard status workflow.
- **Invoice Generator**: Multi-currency (default INR), configurable tax/GST labels & rates, line items, discounts, statuses, PDF export (`jsPDF` + `autoTable`), print.
- **Customer Manager (CRM)**: Directory with search, notes, and linked booking/invoice history.
- **Enquiry Management**: Public website enquiry form + dashboard status management.
- **Analytics Dashboard**: Real metrics and Recharts visualizations calculated strictly from database events and records.
- **Payments**: Razorpay ₹199 one-time lifetime access checkout, backend order creation, HMAC-SHA256 signature verification, webhook handler, duplicate activation prevention.

## Quick Start
```bash
npm install
cp .env.example .env
# Fill in your Supabase and Razorpay public keys in .env
npm run dev
```

See the guides in `/docs`:
- [Setup & Production Build](docs/SETUP.md)
- [Database & RLS Migrations](docs/DATABASE.md)
- [Razorpay Payment Integration](docs/RAZORPAY.md)
- [Custom Domain Verification & Routing](docs/CUSTOM_DOMAINS.md)
- [Testing Checklist](docs/TESTING.md)
