import { UserPlus, Building2, Rocket, TrendingUp } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create your account',
    desc: 'Sign up with Supabase Auth email verification. Unlock lifetime access once for ₹199 via Razorpay.',
  },
  {
    step: '02',
    icon: Building2,
    title: 'Set up your business',
    desc: 'Add logo, currency, opening hours, contact details, tax settings, and social links. Add multiple businesses anytime.',
  },
  {
    step: '03',
    icon: Rocket,
    title: 'Publish site & QR menu',
    desc: 'Turn on your mini website, generate real QR codes for your menu, and accept bookings and enquiries instantly.',
  },
  {
    step: '04',
    icon: TrendingUp,
    title: 'Bill & track growth',
    desc: 'Issue PDF invoices, manage customers, and review real-time analytics calculated from your actual database records.',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28 border-t border-bizora-steel/40 bg-bizora-midnight/35">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bizora-soft mb-3">
            Workflow
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-bizora-cloud">
            How Bizora works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="relative rounded-2xl border border-bizora-steel/70 bg-bizora-navy/70 p-6 bizora-card-hover"
            >
              <span className="font-display text-4xl font-bold text-bizora-steel">{s.step}</span>
              <div className="mt-4 flex h-10 w-10 items-center justify-center rounded-xl bg-bizora-steel/60 text-bizora-cloud">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-bizora-cloud">{s.title}</h3>
              <p className="mt-2 text-sm text-bizora-ice leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
