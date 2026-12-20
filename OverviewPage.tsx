import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  Users,
  MessageSquare,
  FileText,
  Globe,
  QrCode,
  ArrowRight,
  Eye,
} from 'lucide-react';
import { useBusiness } from '@/context/BusinessContext';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { StatusPill } from '@/components/ui/StatusPill';
import { bookingService } from '@/services/booking.service';
import { customerService } from '@/services/customer.service';
import { enquiryService } from '@/services/enquiry.service';
import { invoiceService } from '@/services/invoice.service';
import { analyticsService } from '@/services/analytics.service';
import { Booking, Enquiry } from '@/types/database';
import { formatCurrency } from '@/lib/currencies';
import { formatDate, formatTime } from '@/lib/utils';

export function OverviewPage() {
  const { activeBusiness, loading: bizLoading } = useBusiness();
  const { entitlement } = useAuth();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    visits: 0,
    menuViews: 0,
    bookings: 0,
    customers: 0,
    enquiries: 0,
    revenue: 0,
  });
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<Enquiry[]>([]);

  useEffect(() => {
    if (!activeBusiness) return;
    let active = true;
    setLoading(true);
    Promise.all([
      bookingService.list(activeBusiness.id),
      customerService.list(activeBusiness.id),
      enquiryService.list(activeBusiness.id),
      invoiceService.list(activeBusiness.id),
      analyticsService.listEvents(activeBusiness.id),
    ])
      .then(([bookings, customers, enquiries, invoices, events]) => {
        if (!active) return;
        const paidTotal = invoices
          .filter((inv) => inv.status === 'Paid')
          .reduce((sum, inv) => sum + Number(inv.total_amount || 0), 0);
        setStats({
          visits: events.filter((e) => e.event_type === 'website_visit').length,
          menuViews: events.filter((e) => e.event_type === 'menu_view').length,
          bookings: bookings.length,
          customers: customers.length,
          enquiries: enquiries.length,
          revenue: paidTotal,
        });
        setRecentBookings(bookings.slice(0, 5));
        setRecentEnquiries(enquiries.slice(0, 5));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeBusiness]);

  if (bizLoading) return <LoadingSpinner label="Loading workspace..." />;

  if (!activeBusiness) {
    return (
      <EmptyState
        icon={<Building2 className="h-6 w-6" />}
        title="Create your first business"
        description="Set up a cafe, salon, studio, shop, or service business to unlock websites, QR menus, bookings, and invoices."
        actionLabel="Create Business"
        onAction={() => {
          window.location.href = '/dashboard/businesses';
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-bizora-cloud">
            {activeBusiness.name}
          </h1>
          <p className="mt-1 text-sm text-bizora-ice">
            Live overview calculated from real database records.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard/website">
            <Button variant="outline" size="sm" icon={<Globe className="h-4 w-4" />}>
              Website Builder
            </Button>
          </Link>
          <Link to="/dashboard/menu">
            <Button size="sm" icon={<QrCode className="h-4 w-4" />}>
              QR Menu
            </Button>
          </Link>
        </div>
      </div>

      {!entitlement?.has_lifetime_access && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-bizora-soft/50 bg-bizora-midnight/90 px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-bizora-cloud">Activate Lifetime Bizora Access — ₹199</p>
            <p className="text-xs text-bizora-ice mt-0.5">
              One-time Razorpay payment. No recurring subscriptions.
            </p>
          </div>
          <Link to="/dashboard/settings">
            <Button size="sm">Upgrade in Settings</Button>
          </Link>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Fetching real-time metrics..." />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Website Visits', value: stats.visits, icon: Eye },
              { label: 'QR Menu Views', value: stats.menuViews, icon: QrCode },
              { label: 'Bookings', value: stats.bookings, icon: CalendarDays },
              { label: 'Customers', value: stats.customers, icon: Users },
              { label: 'Enquiries', value: stats.enquiries, icon: MessageSquare },
              {
                label: 'Paid Invoice Total',
                value: formatCurrency(stats.revenue, activeBusiness.currency),
                icon: FileText,
              },
            ].map((card) => (
              <Card key={card.label} className="p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-bizora-ice font-medium">{card.label}</span>
                  <card.icon className="h-4 w-4 text-bizora-soft" />
                </div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-bizora-cloud truncate">
                  {card.value}
                </p>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-bizora-cloud">Recent Bookings</h2>
                <Link
                  to="/dashboard/bookings"
                  className="text-xs text-bizora-ice hover:text-bizora-cloud inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              {recentBookings.length === 0 ? (
                <p className="text-sm text-bizora-soft py-6 text-center">No bookings recorded yet.</p>
              ) : (
                <div className="divide-y divide-bizora-steel/50">
                  {recentBookings.map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-bizora-cloud">{b.customer_name}</p>
                        <p className="truncate text-xs text-bizora-ice">
                          {b.service_name} • {formatDate(b.booking_date)} at {formatTime(b.booking_time)}
                        </p>
                      </div>
                      <StatusPill status={b.status} />
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-bizora-cloud">Recent Enquiries</h2>
                <Link
                  to="/dashboard/enquiries"
                  className="text-xs text-bizora-ice hover:text-bizora-cloud inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              {recentEnquiries.length === 0 ? (
                <p className="text-sm text-bizora-soft py-6 text-center">No enquiries received yet.</p>
              ) : (
                <div className="divide-y divide-bizora-steel/50">
                  {recentEnquiries.map((enq) => (
                    <div key={enq.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-bizora-cloud">{enq.customer_name}</p>
                        <p className="truncate text-xs text-bizora-ice">{enq.message}</p>
                      </div>
                      <StatusPill status={enq.status} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
