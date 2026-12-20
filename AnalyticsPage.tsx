import { useEffect, useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useBusiness } from '@/context/BusinessContext';
import { analyticsService } from '@/services/analytics.service';
import { bookingService } from '@/services/booking.service';
import { customerService } from '@/services/customer.service';
import { enquiryService } from '@/services/enquiry.service';
import { invoiceService } from '@/services/invoice.service';
import { AnalyticsEvent, Booking, Enquiry, Invoice } from '@/types/database';
import { formatCurrency } from '@/lib/currencies';
import { formatDateTime } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

type RangeKey = '7d' | '30d' | '90d' | 'all';

export function AnalyticsPage() {
  const { activeBusiness } = useBusiness();
  const [range, setRange] = useState<RangeKey>('30d');
  const [loading, setLoading] = useState(false);

  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customerCount, setCustomerCount] = useState(0);

  useEffect(() => {
    if (!activeBusiness) return;
    setLoading(true);
    const now = new Date();
    let fromIso: string | undefined;
    if (range !== 'all') {
      const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
      const fromDate = new Date(now.getTime() - days * 86400000);
      fromIso = fromDate.toISOString();
    }

    Promise.all([
      analyticsService.listEvents(activeBusiness.id, fromIso),
      bookingService.list(activeBusiness.id),
      customerService.list(activeBusiness.id),
      enquiryService.list(activeBusiness.id),
      invoiceService.list(activeBusiness.id),
    ])
      .then(([ev, bk, cu, enq, inv]) => {
        setEvents(ev);
        setBookings(bk);
        setCustomerCount(cu.length);
        setEnquiries(enq);
        setInvoices(inv);
      })
      .finally(() => setLoading(false));
  }, [activeBusiness?.id, range]);

  const bookingTrend = useMemo(() => {
    const map = new Map<string, number>();
    bookings.forEach((b) => {
      map.set(b.booking_date, (map.get(b.booking_date) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, count]) => ({ date, count }));
  }, [bookings]);

  if (!activeBusiness) {
    return (
      <EmptyState
        icon={<BarChart3 className="h-6 w-6" />}
        title="Select a business first"
        description="Choose a business to view real database analytics."
      />
    );
  }

  const websiteVisits = events.filter((e) => e.event_type === 'website_visit').length;
  const menuViews = events.filter((e) => e.event_type === 'menu_view').length;
  const paidTotal = invoices
    .filter((i) => i.status === 'Paid')
    .reduce((sum, i) => sum + Number(i.total_amount || 0), 0);
  const outstandingTotal = invoices
    .filter((i) => i.status === 'Unpaid' || i.status === 'Overdue')
    .reduce((sum, i) => sum + Number(i.total_amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-bizora-cloud">Analytics</h1>
          <p className="text-sm text-bizora-ice">Computed strictly from real events and saved database records.</p>
        </div>
        <div className="flex gap-1.5 rounded-xl border border-bizora-steel bg-bizora-midnight p-1">
          {(['7d', '30d', '90d', 'all'] as RangeKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setRange(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                range === key ? 'bg-bizora-steel text-bizora-cloud' : 'text-bizora-ice hover:text-bizora-cloud'
              }`}
            >
              {key === 'all' ? 'All Time' : key.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Aggregating real metrics..." />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Website Visits', val: websiteVisits },
              { label: 'QR Menu Views', val: menuViews },
              { label: 'Booking Requests', val: bookings.length },
              { label: 'Enquiries', val: enquiries.length },
              { label: 'Customers', val: customerCount },
              { label: 'Paid Revenue', val: formatCurrency(paidTotal, activeBusiness.currency) },
            ].map((item) => (
              <Card key={item.label} className="p-4 sm:p-5">
                <p className="text-xs text-bizora-ice">{item.label}</p>
                <p className="mt-2 font-display text-2xl font-bold text-bizora-cloud">{item.val}</p>
              </Card>
            ))}
          </div>

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-bizora-cloud">Booking Trend</h2>
              <span className="text-xs text-bizora-soft">
                Outstanding Invoices: {formatCurrency(outstandingTotal, activeBusiness.currency)}
              </span>
            </div>
            {bookingTrend.length === 0 ? (
              <p className="text-sm text-bizora-soft py-10 text-center">No booking records yet to chart.</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#253745" />
                    <XAxis dataKey="date" stroke="#9BA8AB" fontSize={11} />
                    <YAxis stroke="#9BA8AB" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#11212D',
                        borderColor: '#253745',
                        color: '#CCD0CF',
                        borderRadius: '12px',
                      }}
                    />
                    <Bar dataKey="count" fill="#9BA8AB" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-bizora-cloud">Recent Activity Events</h2>
            {events.length === 0 ? (
              <p className="text-sm text-bizora-soft py-6 text-center">
                No tracked events yet. Events record automatically when visitors open your website or QR menu.
              </p>
            ) : (
              <div className="divide-y divide-bizora-steel/40">
                {events.slice(0, 12).map((ev) => (
                  <div key={ev.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="capitalize text-bizora-cloud">{ev.event_type.replace(/_/g, ' ')}</span>
                    <span className="text-xs text-bizora-soft">{formatDateTime(ev.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
