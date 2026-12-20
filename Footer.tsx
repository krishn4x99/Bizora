import { Link } from 'react-router-dom';
import { BizoraLogo } from '@/components/brand/BizoraLogo';

export function Footer() {
  return (
    <footer className="border-t border-bizora-steel/50 bg-bizora-navy/90 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <BizoraLogo showTagline markClassName="h-9 w-9" />
          <div className="flex flex-wrap gap-6 text-sm text-bizora-ice">
            <a href="#features" className="hover:text-bizora-cloud transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-bizora-cloud transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-bizora-cloud transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-bizora-cloud transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-bizora-cloud transition-colors">Contact</a>
            <Link to="/login" className="hover:text-bizora-cloud transition-colors">Login</Link>
            <Link to="/signup" className="hover:text-bizora-cloud transition-colors">Sign Up</Link>
          </div>
        </div>
        <div className="mt-8 border-t border-bizora-steel/40 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-bizora-soft">
          <p>© {new Date().getFullYear()} Bizora. All rights reserved.</p>
          <p>One-time ₹199 lifetime access • Powered by Supabase & Razorpay</p>
        </div>
      </div>
    </footer>
  );
}
