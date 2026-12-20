# Custom Domain Verification & Routing Guide

Bizora performs real DNS checks via the `verify-custom-domain` Supabase Edge Function using Cloudflare DNS-over-HTTPS. No domain is marked verified until both DNS records match.

## Required Customer DNS Records
1. **TXT Record (Ownership Verification)**
   - Host: `_bizora.yourdomain.com`
   - Value: unique `domain_verification_token` shown in **Website Builder**
2. **CNAME Record (Traffic Routing)**
   - Host: `www.yourdomain.com` (or chosen subdomain)
   - Target: `cname.bizora.app` (or your `BIZORA_DNS_TARGET` env value)

## Production Reverse-Proxy / Wildcard Routing
At your hosting provider (Cloudflare for SaaS, Vercel Multi-Tenant, or Nginx), route incoming custom hostnames to the Bizora SPA. Your edge router or app can resolve the `Host` header against `website_settings.custom_domain` where `domain_status = 'verified'` and `is_published = true`.
