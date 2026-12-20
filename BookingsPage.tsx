import React, { useEffect, useState } from 'react';
import { CalendarDays, Trash2, Plus, Filter } from 'lucide-react';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { bookingService } from '@/services/booking.service';
import { customerService } from '@/services/customer.service';
import { Booking, BookingStatus, Customer } from '@/types/database';
import { extractErrorMessage, formatDate, formatTime, todayIsoDate } from '@/lib/utils';
import { isFutureDateTime } from '@/lib/validation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { StatusPill } from '@/components/ui/StatusPill';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

const STATUS_OPTIONS: BookingStatus[] = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];

export function BookingsPage() {
  const { activeBusiness } = useBusiness();
  const toast = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Booking | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    customer_id: '',
    customer_name: '',
    phone: '',
    email: '',
    service_name: '',
    booking_date: todayIsoDate(),
    booking_time: '12:00',
    notes: '',
  });

  const loadBookings = async () => {
    if (!activeBusiness) return;
    setLoading(true);
    try {
      const [list, custs] = await Promise.all([
        bookingService.list(activeBusiness.id, dateFilter || undefined),
        customerService.list(activeBusiness.id),
      ]);
      setBookings(list);
      setCustomers(custs);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [activeBusiness?.id, dateFilter]);

  if (!activeBusiness) {
    return (
      <EmptyState
        icon={<CalendarDays className="h-6 w-6" />}
        title="Select a business first"
        description="Choose a business to manage customer bookings."
      />
    );
  }

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    try {
      const updated = await bookingService.updateStatus(id, status);
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      toast.success(`Booking marked ${status}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFutureDateTime(form.booking_date, form.booking_time)) {
      toast.error('Booking date and time cannot be in the past.');
      return;
    }
    setSaving(true);
    try {
      const created = await bookingService.create({
        business_id: activeBusiness.id,
        customer_id: form.customer_id || null,
        customer_name: form.customer_name,
        phone: form.phone,
        email: form.email,
        service_name: form.service_name,
        booking_date: form.booking_date,
        booking_time: form.booking_time,
        notes: form.notes,
      });
      setBookings((prev) => [created, ...prev]);
      setModalOpen(false);
      toast.success('Booking added.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await bookingService.remove(deleteTarget.id);
      setBookings((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      toast.success('Booking deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-bizora-cloud">Bookings</h1>
          <p className="text-sm text-bizora-ice">Confirmed slots automatically block conflicting appointments.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} icon={<Plus className="h-4 w-4" />}>
          New Booking
        </Button>
      </div>

      <Card className="flex flex-wrap items-center gap-3 p-4">
        <Filter className="h-4 w-4 text-bizora-ice" />
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl bg-bizora-navy border border-bizora-steel px-3 py-1.5 text-xs text-bizora-cloud"
        />
        {dateFilter && (
          <Button variant="ghost" size="sm" onClick={() => setDateFilter('')}>
            Clear date filter
          </Button>
        )}
      </Card>

      {loading ? (
        <LoadingSpinner label="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-6 w-6" />}
          title="No bookings found"
          description="Public booking requests from your website or manually created bookings appear here."
          actionLabel="Add Booking"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-bizora-steel bg-bizora-navy/60 text-left text-xs uppercase tracking-wider text-bizora-ice">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bizora-steel/40">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-bizora-steel/20">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-bizora-cloud">{b.customer_name}</p>
                      <p className="text-xs text-bizora-ice">{b.phone}{b.email ? ` • ${b.email}` : ''}</p>
                      {b.notes && <p className="text-xs text-bizora-soft mt-0.5 line-clamp-1">{b.notes}</p>}
                    </td>
                    <td className="px-4 py-3.5 text-bizora-cloud">{b.service_name}</td>
                    <td className="px-4 py-3.5 text-bizora-ice whitespace-nowrap">
                      {formatDate(b.booking_date)} • {formatTime(b.booking_time)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <StatusPill status={b.status} />
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value as BookingStatus)}
                          className="rounded-lg bg-bizora-navy border border-bizora-steel px-2 py-1 text-xs text-bizora-cloud"
                          aria-label={`Change status for ${b.customer_name}`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(b)}
                        className="text-red-300 hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Booking">
        <form onSubmit={handleCreate} className="space-y-4">
          {customers.length > 0 && (
            <Select
              label="Link Existing Customer (Optional)"
              value={form.customer_id}
              onChange={(e) => {
                const picked = customers.find((c) => c.id === e.target.value);
                setForm({
                  ...form,
                  customer_id: e.target.value,
                  customer_name: picked ? picked.name : form.customer_name,
                  phone: picked ? picked.phone : form.phone,
                  email: picked ? picked.email : form.email,
                });
              }}
              options={[
                { value: '', label: '— None / New Customer —' },
                ...customers.map((c) => ({ value: c.id, label: `${c.name} (${c.phone || c.email || 'No contact'})` })),
              ]}
            />
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Customer Name" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} required />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Service Name" value={form.service_name} onChange={(e) => setForm({ ...form, service_name: e.target.value })} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Date" type="date" min={todayIsoDate()} value={form.booking_date} onChange={(e) => setForm({ ...form, booking_date: e.target.value })} required />
            <Input label="Time" type="time" value={form.booking_time} onChange={(e) => setForm({ ...form, booking_time: e.target.value })} required />
          </div>
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Booking</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete booking?"
        message={`Remove booking for ${deleteTarget?.customer_name} on ${deleteTarget?.booking_date}?`}
      />
    </div>
  );
}
