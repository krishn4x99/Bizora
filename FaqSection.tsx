import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const FAQS = [
  {
    q: 'Is ₹199 really a one-time payment?',
    a: 'Yes. Bizora V1 offers lifetime account access for a single ₹199 INR payment processed securely through Razorpay. There are no recurring monthly subscription plans in V1.',
  },
  {
    q: 'How many businesses can I manage from one account?',
    a: 'There is no artificial business-count limit. You can create a cafe, a salon, and a freelance studio under one Bizora login and switch between them instantly.',
  },
  {
    q: 'How does custom domain connection work?',
    a: 'In Website Builder you receive a unique DNS TXT verification token and CNAME target. Bizora performs a real DNS-over-HTTPS check via a Supabase Edge Function before marking any domain as verified.',
  },
  {
    q: 'Are GST or tax rates hardcoded?',
    a: 'No. INR is selected by default, and other global currencies are supported. You configure your own tax label (e.g., GST, VAT) and tax rate per business or per invoice.',
  },
  {
    q: 'Where is my business data stored?',
    a: 'All records are stored in your Supabase PostgreSQL database with Row Level Security (RLS) so each authenticated user can only read and modify their own business data.',
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 sm:py-28 border-t border-bizora-steel/40 bg-bizora-midnight/30">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bizora-soft mb-3">
            FAQ
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-bizora-cloud">
            Common questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-bizora-steel/70 bg-bizora-navy/70 overflow-hidden"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-bizora-cloud hover:bg-bizora-steel/25 transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn('h-4 w-4 text-bizora-ice shrink-0 transition-transform', isOpen && 'rotate-180')}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-bizora-ice leading-relaxed border-t border-bizora-steel/40 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
