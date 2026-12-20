import { Link } from 'react-router-dom';
import { Check, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const INCLUDED = [
  'Unlimited businesses under one account',
  'Mini Website Builder with subdomain & custom domain DNS verification',
  'QR Menu Maker with PNG, SVG & print exports',
  'Conflict-free Public Booking System',
  'GST-ready PDF Invoice Generator (multi-currency)',
  'Customer Manager (CRM) & Enquiry Inbox',
  'Real database-calculated Analytics Dashboard',
  'No monthly renewals or hidden SaaS tiers',
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-20 sm:py-28 border-t border-bizora-steel/40">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bizora-soft mb-3">
            Simple Pricing
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-bizora-cloud">
            One payment. Lifetime access.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-bizora-ice">
            No monthly subscription traps in V1. Pay once via Razorpay and own your Bizora workspace.
          </p>
        </div>

        <Card className="relative overflow-hidden border-bizora-soft/60 p-8 sm:p-10 shadow-bizora-glow">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-bizora-steel/70 px-3 py-1 text-xs font-medium text-bizora-cloud mb-4">
                <ShieldCheck className="h-3.5 w-3.5 text-bizora-ice" /> Bizora Lifetime V1
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl sm:text-6xl font-bold text-bizora-cloud">₹199</span>
                <span className="text-sm text-bizora-ice">one-time payment</span>
              </div>
              <p className="mt-3 text-sm text-bizora-ice max-w-md">
                Lifetime access is activated server-side only after verified Razorpay payment signature and webhook confirmation.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:items-end shrink-0">
              <Link to="/signup">
                <Button size="lg" className="w-full md:w-auto">
                  Get Lifetime Access
                </Button>
              </Link>
              <span className="text-xs text-bizora-soft">Secured by Razorpay Checkout</span>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-bizora-steel/60 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {INCLUDED.map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-bizora-cloud">
                <Check className="h-4 w-4 text-bizora-ice shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}
