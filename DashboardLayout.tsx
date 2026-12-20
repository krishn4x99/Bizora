import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Globe,
  QrCode,
  CalendarDays,
  Users,
  MessageSquare,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { BizoraLogo } from '@/components/brand/BizoraLogo';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/businesses', label: 'My Businesses', icon: Building2 },
  { to: '/dashboard/website', label: 'Website Builder', icon: Globe },
  { to: '/dashboard/menu', label: 'QR Menu', icon: QrCode },
  { to: '/dashboard/bookings', label: 'Bookings', icon: CalendarDays },
  { to: '/dashboard/customers', label: 'Customers', icon: Users },
  { to: '/dashboard/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/dashboard/invoices', label: 'Invoices', icon: FileText },
  { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, profile, entitlement, signOut } = useAuth();
  const { businesses, activeBusiness, setActiveBusinessId } = useBusiness();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-bizora-midnight border-r border-bizora-steel/60">
      <div className="flex h-16 items-center justify-between px-5 border-b border-bizora-steel/50">
        <button onClick={() => navigate('/dashboard')} className="focus:outline-none">
          <BizoraLogo markClassName="h-8 w-8" />
        </button>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 text-bizora-ice hover:text-bizora-cloud"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Business Switcher */}
      <div className="px-4 py-4 border-b border-bizora-steel/50">
        <label className="block text-[10px] font-semibold uppercase tracking-wider text-bizora-soft mb-1.5">
          Active Business
        </label>
        {businesses.length > 0 ? (
          <div className="relative">
            <select
              value={activeBusiness?.id ?? ''}
              onChange={(e) => setActiveBusinessId(e.target.value)}
              className="w-full appearance-none rounded-xl border border-bizora-steel bg-bizora-navy px-3 py-2 pr-8 text-sm font-medium text-bizora-cloud focus:border-bizora-ice focus:outline-none cursor-pointer"
            >
              {businesses.map((biz) => (
                <option key={biz.id} value={biz.id} className="bg-bizora-midnight">
                  {biz.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-bizora-ice" />
          </div>
        ) : (
          <button
            onClick={() => {
              navigate('/dashboard/businesses');
              setSidebarOpen(false);
            }}
            className="w-full rounded-xl border border-dashed border-bizora-soft/60 px-3 py-2 text-xs text-bizora-ice hover:border-bizora-ice hover:text-bizora-cloud transition-colors text-left"
          >
            + Create your first business
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-bizora-steel text-bizora-cloud shadow-bizora-sm'
                  : 'text-bizora-ice hover:bg-bizora-steel/40 hover:text-bizora-cloud'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Account Footer */}
      <div className="border-t border-bizora-steel/50 p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bizora-steel text-xs font-bold text-bizora-cloud uppercase">
            {(profile?.full_name || user?.email || 'U').slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-bizora-cloud">
              {profile?.full_name || 'Bizora Owner'}
            </p>
            <p className="truncate text-xs text-bizora-soft">{user?.email}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          {entitlement?.has_lifetime_access ? (
            <Badge variant="success" className="gap-1">
              <ShieldCheck className="h-3 w-3" /> Lifetime Active
            </Badge>
          ) : (
            <button onClick={() => navigate('/dashboard/settings')} className="text-left">
              <Badge variant="warning">Upgrade ₹199</Badge>
            </button>
          )}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-bizora-ice hover:bg-bizora-steel/50 hover:text-bizora-cloud transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Log out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bizora-navy text-bizora-cloud flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-bizora-navy/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-bizora-steel/50 bg-bizora-navy/85 backdrop-blur-xl px-4 sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-bizora-ice hover:bg-bizora-steel/40"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-bizora-cloud">
                {activeBusiness ? activeBusiness.name : 'Bizora Dashboard'}
              </p>
              <p className="hidden sm:block truncate text-xs text-bizora-soft">
                {activeBusiness ? activeBusiness.category : 'Manage all your businesses in one place'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeBusiness && (
              <a
                href={`/site/${activeBusiness.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-bizora-steel px-3 py-1.5 text-xs text-bizora-ice hover:border-bizora-ice hover:text-bizora-cloud transition-colors"
              >
                <Globe className="h-3.5 w-3.5" /> View Live Site
              </a>
            )}
            <button
              onClick={() => navigate('/dashboard/enquiries')}
              className="relative rounded-lg border border-bizora-steel p-2 text-bizora-ice hover:border-bizora-ice hover:text-bizora-cloud transition-colors"
              aria-label="View enquiries and notifications"
            >
              <Bell className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
