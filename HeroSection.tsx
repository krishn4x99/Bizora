import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Globe, QrCode, CalendarDays, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { BizoraLogo } from '@/components/brand/BizoraLogo';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:pb-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center animate-slide-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-bizora-steel bg-bizora-midnight/80 px-4 py-1.5 text-xs font-medium text-bizora-ice mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-bizora-ice" />
            All-in-one SaaS • ₹199 One-Time Lifetime Access
          </div>

          <div className="flex justify-center mb-6">
            <BizoraLogo showTagline markClassName="h-12 w-12" />
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-bizora-cloud leading-[1.08]">
            Run every corner of your business from{' '}
            <span className="bg-gradient-to-r from-bizora-cloud via-bizora-ice to-bizora-soft bg-clip-text text-transparent">
              one quiet workspace.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-bizora-ice leading-relaxed max-w-2xl mx-auto">
            Built for cafes, salons, gyms, freelancers, local shops, and service providers. Launch your
            mini website, publish QR menus, manage bookings, track customers, generate GST-ready PDF
            invoices, and read real database analytics — without monthly subscriptions.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto" icon={<ArrowRight className="h-4 w-4" />}>
                Start with Bizora — ₹199
              </Button>
            </Link>
            <a href="#features" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Explore Modules
              </Button>
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-bizora-soft">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-bizora-ice" /> No monthly fees
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-bizora-ice" /> Unlimited businesses
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-bizora-ice" /> Real Supabase PostgreSQL & RLS
            </span>
          </div>
        </div>

        {/* Interactive Module Preview Grid */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
          {[
            {
              icon: Globe,
              title: 'Mini Website Builder',
              desc: 'Subdomain + real DNS custom domain verification with live enquiry & booking forms.',
            },
            {
              icon: QrCode,
              title: 'QR Menu Maker',
              desc: 'Categories, pricing, stock toggles, and real downloadable PNG/SVG QR codes.',
            },
            {
              icon: CalendarDays,
              title: 'Conflict-Free Bookings',
              desc: 'Blocks past dates and overlapping confirmed appointments right in PostgreSQL.',
            },
            {
              icon: FileText,
              title: 'PDF Invoice Generator',
              desc: 'Multi-currency billing defaulting to INR with configurable GST/tax rates.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bizora-surface bizora-card-hover rounded-2xl p-5 flex flex-col gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bizora-steel/60 text-bizora-cloud">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-bizora-cloud">{item.title}</h3>
              <p className="text-xs leading-relaxed text-bizora-ice">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
