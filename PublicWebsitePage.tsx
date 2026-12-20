import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, QrCode, CalendarDays, MessageSquare, CheckCircle2 } from 'lucide-react';
import { websiteService } from '@/services/website.service';
import { businessService } from '@/services/business.service';
import { bookingService } from '@/services/booking.service';
import { enquiryService } from '@/services/enquiry.service';
import { analyticsService } from '@/services/analytics.service';
import { Business, OpeningHours, WebsiteSettings } from '@/types/database';
import { isFutureDateTime, isValidEmail } from '@/lib/validation';
import { extractErrorMessage, todayIsoDate } from '@/lib/utils';
import { AnimatedBackground } from '@/components/brand/AnimatedBackground';
import { BizoraLogo } from '@/components/brand/BizoraLogo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const DAYS: Array<keyof OpeningHours> = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export function PublicWebsitePage() {
  const { subdomain = '' } = useParams();
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Booking form state
  const [booking, setBooking] = useState({
    customer_name: '',
    phone: '',
    email: '',
    service_name: '',
    booking_date: todayIsoDate(),
    booking_time: '12:00',
    notes: '',
  });
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingErr, setBookingErr] = useState('');

  // Enquiry form state
  const [enquiry, setEnquiry] = useState({ customer_name: '', email: '', phone: '', message: '' });
  const [enquiryBusy, setEnquiryBusy] = useState(false);
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [enquiryErr, setEnquiryErr] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    websiteService
      .getPublicBySubdomain(subdomain)
      .then(async (ws) => {
        if (!active) return;
        if (!ws) {
          setNotFound(true);
          return;
        }
        setSettings(ws);
        const biz = await businessService.getById(ws.business_id);
        if (!active) return;
        setBusiness(biz);
        if (biz) {
          analyticsService.trackEvent(biz.id, 'website_visit', `/site/${subdomain}`);
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [subdomain]);

  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business) return;
    setBookingErr('');
    setBookingMsg('');
    if (!isFutureDateTime(booking.booking_date, booking.booking_time)) {
      setBookingErr('Please pick a future date and time.');
      return;
    }
    setBookingBusy(true);
    try {
      await bookingService.submitPublic({ business_id: business.id, ...booking });
      analyticsService.trackEvent(business.id, 'booking_request', `/site/${subdomain}`);
      setBookingMsg('Your booking request has been received! The business will confirm it shortly.');
      setBooking({
        customer_name: '',
        phone: '',
        email: '',
        service_name: '',
        booking_date: todayIsoDate(),
        booking_time: '12:00',
        notes: '',
      });
    } catch (err) {
      setBookingErr(extractErrorMessage(err, 'Could not submit booking request.'));
    } finally {
      setBookingBusy(false);
    }
  };

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business) return;
    setEnquiryErr('');
    setEnquiryMsg('');
    if (!isValidEmail(enquiry.email)) {
      setEnquiryErr('Please enter a valid email address.');
      return;
    }
    setEnquiryBusy(true);
    try {
      await enquiryService.submitPublic({ business_id: business.id, ...enquiry });
      analyticsService.trackEvent(business.id, 'enquiry_submitted', `/site/${subdomain}`);
      setEnquiryMsg('Thank you! Your enquiry has been sent.');
      setEnquiry({ customer_name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setEnquiryErr(extractErrorMessage(err, 'Could not send enquiry.'));
    } finally {
      setEnquiryBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bizora-navy">
        <LoadingSpinner label="Loading business website..." />
      </div>
    );
  }

  if (notFound || !settings || !business) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-bizora-navy px-4 text-center">
        <BizoraLogo markClassName="h-10 w-10" />
        <h1 className="mt-6 font-display text-2xl font-bold text-bizora-cloud">Website not published</h1>
        <p className="mt-2 text-sm text-bizora-ice max-w-md">
          No published Bizora website was found at <code>/site/{subdomain}</code>.
        </p>
        <Link to="/" className="mt-6">
          <Button variant="outline" size="sm">Back to Bizora</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AnimatedBackground />

      <header className="border-b border-bizora-steel/50 bg-bizora-navy/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {business.logo_url ? (
              <img src={business.logo_url} alt={business.name} className="h-9 w-9 rounded-xl object-cover border border-bizora-steel" />
            ) : (
              <div className="h-9 w-9 rounded-xl bg-bizora-steel flex items-center justify-center text-xs font-bold text-bizora-cloud">
                {business.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <span className="font-display font-semibold text-bizora-cloud truncate">{business.name}</span>
          </div>
          <div className="flex items-center gap-2">
            {settings.enable_menu_link && (
              <Link to={`/menu/${business.slug}`}>
                <Button variant="outline" size="sm" icon={<QrCode className="h-3.5 w-3.5" />}>
                  Menu
                </Button>
              </Link>
            )}
            {settings.enable_booking && (
              <a href="#book">
                <Button size="sm">{settings.cta_label || 'Book Now'}</Button>
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12 space-y-12">
        {/* Hero */}
        <section className="space-y-6">
          {settings.hero_image_url && (
            <img
              src={settings.hero_image_url}
              alt={settings.headline || business.name}
              className="w-full h-64 sm:h-96 object-cover rounded-3xl border border-bizora-steel shadow-bizora-lg"
            />
          )}
          <div className="space-y-3">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-bizora-soft">
              {business.category}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-bizora-cloud">
              {settings.headline || business.name}
            </h1>
            <p className="text-base text-bizora-ice leading-relaxed max-w-3xl">
              {settings.description || business.description}
            </p>
          </div>
        </section>

        {/* Contact & Opening Hours */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-bizora-cloud">Contact Details</h2>
            {(settings.contact_address || business.address) && (
              <p className="flex items-start gap-2.5 text-sm text-bizora-ice">
                <MapPin className="h-4 w-4 text-bizora-soft shrink-0 mt-0.5" />
                <span>{settings.contact_address || business.address}</span>
              </p>
            )}
            {(settings.contact_phone || business.phone) && (
              <p className="flex items-center gap-2.5 text-sm text-bizora-ice">
                <Phone className="h-4 w-4 text-bizora-soft shrink-0" />
                <span>{settings.contact_phone || business.phone}</span>
              </p>
            )}
            {(settings.contact_email || business.email) && (
              <p className="flex items-center gap-2.5 text-sm text-bizora-ice">
                <Mail className="h-4 w-4 text-bizora-soft shrink-0" />
                <span>{settings.contact_email || business.email}</span>
              </p>
            )}
          </Card>

          <Card className="space-y-2.5">
            <h2 className="text-base font-semibold text-bizora-cloud inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-bizora-ice" /> Opening Hours
            </h2>
            <div className="space-y-1.5 text-xs">
              {DAYS.map((day) => {
                const h = business.opening_hours?.[day];
                return (
                  <div key={day} className="flex justify-between">
                    <span className="capitalize text-bizora-ice">{day}</span>
                    <span className="text-bizora-cloud font-medium">
                      {!h || h.closed ? 'Closed' : `${h.open} – ${h.close}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </section>

        {/* Booking & Enquiry Forms */}
        <section id="book" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {settings.enable_booking && (
            <Card className="space-y-4">
              <h2 className="text-lg font-semibold text-bizora-cloud inline-flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-bizora-ice" /> Book an Appointment
              </h2>
              {bookingMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-800/60 bg-emerald-950/40 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /> {bookingMsg}
                </div>
              )}
              {bookingErr && (
                <div className="rounded-xl border border-red-800/60 bg-red-950/40 p-3 text-xs text-red-200">
                  {bookingErr}
                </div>
              )}
              <form onSubmit={submitBooking} className="space-y-3">
                <Input label="Your Name" value={booking.customer_name} onChange={(e) => setBooking({ ...booking, customer_name: e.target.value })} required />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Phone" value={booking.phone} onChange={(e) => setBooking({ ...booking, phone: e.target.value })} required />
                  <Input label="Email" type="email" value={booking.email} onChange={(e) => setBooking({ ...booking, email: e.target.value })} />
                </div>
                <Input label="Service / Table" value={booking.service_name} onChange={(e) => setBooking({ ...booking, service_name: e.target.value })} required />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Date" type="date" min={todayIsoDate()} value={booking.booking_date} onChange={(e) => setBooking({ ...booking, booking_date: e.target.value })} required />
                  <Input label="Time" type="time" value={booking.booking_time} onChange={(e) => setBooking({ ...booking, booking_time: e.target.value })} required />
                </div>
                <Textarea label="Notes" rows={2} value={booking.notes} onChange={(e) => setBooking({ ...booking, notes: e.target.value })} />
                <Button type="submit" loading={bookingBusy} className="w-full">Request Booking</Button>
              </form>
            </Card>
          )}

          {settings.enable_enquiries && (
            <Card className="space-y-4">
              <h2 className="text-lg font-semibold text-bizora-cloud inline-flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-bizora-ice" /> Send an Enquiry
              </h2>
              {enquiryMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-800/60 bg-emerald-950/40 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /> {enquiryMsg}
                </div>
              )}
              {enquiryErr && (
                <div className="rounded-xl border border-red-800/60 bg-red-950/40 p-3 text-xs text-red-200">
                  {enquiryErr}
                </div>
              )}
              <form onSubmit={submitEnquiry} className="space-y-3">
                <Input label="Your Name" value={enquiry.customer_name} onChange={(e) => setEnquiry({ ...enquiry, customer_name: e.target.value })} required />
                <Input label="Email" type="email" value={enquiry.email} onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })} required />
                <Input label="Phone" value={enquiry.phone} onChange={(e) => setEnquiry({ ...enquiry, phone: e.target.value })} />
                <Textarea label="Message" rows={4} value={enquiry.message} onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })} required />
                <Button type="submit" variant="secondary" loading={enquiryBusy} className="w-full">Send Enquiry</Button>
              </form>
            </Card>
          )}
        </section>
      </main>

      <footer className="border-t border-bizora-steel/40 py-8 text-center text-xs text-bizora-soft">
        Powered by <Link to="/" className="text-bizora-ice hover:text-bizora-cloud font-semibold">Bizora</Link>
      </footer>
    </div>
  );
}
