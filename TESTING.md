# Testing Checklist

Because external credentials (Supabase project URL/keys and Razorpay test/live keys) and outbound npm installs are required to run live integration tests, verify each flow after configuring `.env` and deploying the SQL migration + Edge Functions:

1. **Build & Typecheck**: `npm install && npm run typecheck && npm run build`
2. **Authentication**: Sign up, confirm email, sign in, refresh page (verify session persistence), test Forgot Password & Reset Password, test Logout.
3. **Multi-Business CRUD**: Create 2+ businesses, switch via sidebar switcher, edit opening hours/logo/currency/tax rate, delete a business with confirmation dialog.
4. **Website Builder**: Edit headline/description, upload hero image, toggle Publish ON, open `/site/<slug>`, test custom domain verification (confirm unverified DNS stays `pending_verification`).
5. **QR Menu Maker**: Add category + item with photo, toggle availability, download PNG & SVG QR codes, print table card, scan/open `/menu/<slug>` on a phone.
6. **Bookings**: Submit public booking for a future slot (verify past dates are blocked), confirm booking in dashboard, attempt confirming a second booking for the exact same date+time (confirm DB rejects conflict).
7. **Customers & Enquiries**: Create customer, submit public enquiry, update enquiry status, link customer to booking & invoice and verify History modal.
8. **Invoices**: Create invoice with discount and custom tax/GST rate, verify subtotal/tax/total math, download PDF, verify INR and secondary currency formatting.
9. **Analytics**: Confirm website visits, menu views, bookings, enquiries, customers, and paid revenue reflect only real database records.
10. **Payments (Razorpay Test Mode)**: Complete ₹199 test checkout, confirm HMAC verification activates `account_entitlements.has_lifetime_access`, confirm repeat order returns 409 conflict, test webhook delivery.
11. **RLS Isolation**: Sign in with a second Supabase user and verify zero access to User A's private businesses, bookings, customers, invoices, or payment records.
