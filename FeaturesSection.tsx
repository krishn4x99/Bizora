import {
  Building2,
  Globe,
  QrCode,
  CalendarDays,
  FileText,
  Users,
  MessageSquare,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';

const FEATURES = [
  {
    icon: Building2,
    title: 'Multi-Business Workspace',
    description:
      'Create and switch between as many businesses as you operate from one login — no artificial business-count cap.',
  },
  {
    icon: Globe,
    title: 'Mini Website Builder',
    description:
      'Customize headlines, branding, opening hours, social links, publish to a Bizora subdomain, or verify your own custom domain via DNS.',
  },
  {
    icon: QrCode,
    title: 'Digital QR Menu Maker',
    description:
      'Organize dishes and services into categories, upload photos, toggle availability, and export crisp PNG, SVG, or printable table QR cards.',
  },
  {
    icon: CalendarDays,
    title: 'Smart Booking System',
    description:
      'Accept public bookings with automatic validation against past slots and unique database-level conflict protection for confirmed appointments.',
  },
  {
    icon: FileText,
    title: 'Professional PDF Invoices',
    description:
      'Generate numbered invoices in INR or global currencies with configurable tax labels/rates, discounts, statuses, and one-click PDF export.',
  },
  {
    icon: Users,
    title: 'Customer Manager (CRM)',
    description:
      'Maintain a searchable client directory with contact details, notes, and linked bookings and invoices across each business.',
  },
  {
    icon: MessageSquare,
    title: 'Enquiry Management',
    description:
      'Capture public website enquiries straight into your dashboard and track them through New, Contacted, Resolved, and Archived statuses.',
  },
  {
    icon: BarChart3,
    title: 'Real Database Analytics',
    description:
      'Inspect actual website visits, menu views, booking trends, customer counts, and invoice totals filtered by date range — zero invented metrics.',
  },
  {
    icon: ShieldCheck,
    title: 'Strict Security & RLS',
    description:
      'Supabase Auth, PostgreSQL Row Level Security, server-side Razorpay signature verification, and webhook-backed access entitlements.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-28 border-t border-bizora-steel/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bizora-soft mb-3">
            Platform Modules
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-bizora-cloud">
            Everything small businesses need. Nothing bloated.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-bizora-ice">
            Every module in Bizora connects to the same real PostgreSQL database with isolated per-business access control.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <Card key={f.title} hoverable className="flex flex-col gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-bizora-steel bg-bizora-navy text-bizora-cloud">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-bizora-cloud mt-1">{f.title}</h3>
              <p className="text-sm text-bizora-ice leading-relaxed">{f.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
