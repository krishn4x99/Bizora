import React, { useEffect, useMemo, useState } from 'react';
import { Users, Plus, Search, Pencil, Trash2, History } from 'lucide-react';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { customerService } from '@/services/customer.service';
import { bookingService } from '@/services/booking.service';
import { invoiceService } from '@/services/invoice.service';
import { Booking, Customer, Invoice } from '@/types/database';
import { extractErrorMessage, formatDate } from '@/lib/utils';
import { formatCurrency } from '@/lib/currencies';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { StatusPill } from '@/components/ui/StatusPill';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export function CustomersPage() {
  const { activeBusiness } = useBusiness();
  const toast = useToast();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [historyTarget, setHistoryTarget] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', notes: '' });

  const loadAll = async () => {
    if (!activeBusiness) return;
    setLoading(true);
    try {
      const [custs, bks, invs] = await Promise.all([
        customerService.list(activeBusiness.id),
        bookingService.list(activeBusiness.id),
        invoiceService.list(activeBusiness.id),
      ]);
      setCustomers(custs);
      setBookings(bks);
      setInvoices(invs);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [activeBusiness?.id]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, search]);

  if (!activeBusiness) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" />}
        title="Select a business first"
        description="Choose a business to manage your customer directory."
      />
    );
  }

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', email: '', phone: '', address: '', notes: '' });
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({ name: c.name, email: c.email, phone: c.phone, address: c.address, notes: c.notes });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const updated = await customerService.update(editing.id, form);
        setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        toast.success('Customer updated.');
      } else {
        const created = await customerService.create({
          business_id: activeBusiness.id,
          ...form,
          tags: [],
        });
        setCustomers((prev) => [created, ...prev]);
        toast.success('Customer added.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await customerService.remove(deleteTarget.id);
      setCustomers((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      toast.success('Customer deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const historyBookings = historyTarget ? bookings.filter((b) => b.customer_id === historyTarget.id) : [];
  const historyInvoices = historyTarget ? invoices.filter((i) => i.customer_id === historyTarget.id) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-bizora-cloud">Customers</h1>
          <p className="text-sm text-bizora-ice">Searchable directory with linked bookings and invoice history.</p>
        </div>
        <Button onClick={openCreate} icon={<Plus className="h-4 w-4" />}>
          Add Customer
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="h-4 w-4 text-bizora-soft absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bizora-input pl-10"
          />
        </div>
      </Card>

      {loading ? (
        <LoadingSpinner label="Loading customers..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No customers found"
          description="Add your first customer to link bookings and generate repeat invoices."
          actionLabel="Add Customer"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <Card key={c.id} className="space-y-3">
              <div>
                <h3 className="font-semibold text-bizora-cloud">{c.name}</h3>
                <p className="text-xs text-bizora-ice">{c.email || 'No email'}</p>
                <p className="text-xs text-bizora-ice">{c.phone || 'No phone'}</p>
              </div>
              {c.notes && <p className="text-xs text-bizora-soft line-clamp-2">{c.notes}</p>}
              <div className="flex items-center gap-2 pt-3 border-t border-bizora-steel/50">
                <Button variant="secondary" size="sm" icon={<History className="h-3.5 w-3.5" />} onClick={() => setHistoryTarget(c)}>
                  History
                </Button>
                <Button variant="ghost" size="sm" onClick={() => openEdit(c)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="sm" className="ml-auto text-red-300" onClick={() => setDeleteTarget(c)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Customer' : 'Add Customer'}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Customer</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(historyTarget)} onClose={() => setHistoryTarget(null)} title={`History — ${historyTarget?.name || ''}`}>
        <div className="space-y-5 text-sm">
          <div>
            <h4 className="font-semibold text-bizora-cloud mb-2">Linked Bookings ({historyBookings.length})</h4>
            {historyBookings.length === 0 ? (
              <p className="text-xs text-bizora-soft">No linked bookings yet.</p>
            ) : (
              <div className="space-y-2">
                {historyBookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-xl bg-bizora-navy/70 border border-bizora-steel p-3">
                    <div>
                      <p className="font-medium text-bizora-cloud">{b.service_name}</p>
                      <p className="text-xs text-bizora-ice">{formatDate(b.booking_date)}</p>
                    </div>
                    <StatusPill status={b.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <h4 className="font-semibold text-bizora-cloud mb-2">Linked Invoices ({historyInvoices.length})</h4>
            {historyInvoices.length === 0 ? (
              <p className="text-xs text-bizora-soft">No linked invoices yet.</p>
            ) : (
              <div className="space-y-2">
                {historyInvoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between rounded-xl bg-bizora-navy/70 border border-bizora-steel p-3">
                    <div>
                      <p className="font-medium text-bizora-cloud">#{inv.invoice_number}</p>
                      <p className="text-xs text-bizora-ice">{formatCurrency(inv.total_amount, inv.currency)}</p>
                    </div>
                    <StatusPill status={inv.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete customer?"
        message={`Remove ${deleteTarget?.name} from your directory? Linked bookings and invoices will remain intact.`}
      />
    </div>
  );
}
