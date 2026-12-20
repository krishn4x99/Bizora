import React, { useEffect, useState } from 'react';
import { FileText, Plus, Download, Trash2, Pencil, Printer } from 'lucide-react';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { calculateInvoiceTotals, invoiceService } from '@/services/invoice.service';
import { customerService } from '@/services/customer.service';
import { downloadInvoicePdf } from '@/lib/pdf';
import { formatCurrency, SUPPORTED_CURRENCIES } from '@/lib/currencies';
import { addDaysIsoDate, extractErrorMessage, formatDate, todayIsoDate } from '@/lib/utils';
import { Customer, Invoice, InvoiceStatus } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { StatusPill } from '@/components/ui/StatusPill';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const INVOICE_STATUSES: InvoiceStatus[] = ['Draft', 'Unpaid', 'Paid', 'Overdue', 'Cancelled'];

interface LineItemDraft {
  description: string;
  quantity: number;
  unit_price: number;
}

export function InvoicesPage() {
  const { activeBusiness } = useBusiness();
  const toast = useToast();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Invoice | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customer_id: '',
    invoice_number: '',
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    customer_address: '',
    currency: 'INR',
    discount_amount: 0,
    tax_label: 'GST',
    tax_rate: 0,
    status: 'Unpaid' as InvoiceStatus,
    invoice_date: todayIsoDate(),
    due_date: addDaysIsoDate(7),
    notes: '',
  });
  const [items, setItems] = useState<LineItemDraft[]>([{ description: '', quantity: 1, unit_price: 0 }]);

  const loadData = async () => {
    if (!activeBusiness) return;
    setLoading(true);
    try {
      const [invs, custs] = await Promise.all([
        invoiceService.list(activeBusiness.id),
        customerService.list(activeBusiness.id),
      ]);
      setInvoices(invs);
      setCustomers(custs);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeBusiness?.id]);

  if (!activeBusiness) {
    return (
      <EmptyState
        icon={<FileText className="h-6 w-6" />}
        title="Select a business first"
        description="Choose a business to create and export PDF invoices."
      />
    );
  }

  const openCreate = () => {
    setEditing(null);
    const nextNum = `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(4, '0')}`;
    setForm({
      customer_id: '',
      invoice_number: nextNum,
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      customer_address: '',
      currency: activeBusiness.currency || 'INR',
      discount_amount: 0,
      tax_label: activeBusiness.default_tax_label || 'GST',
      tax_rate: Number(activeBusiness.default_tax_rate || 0),
      status: 'Unpaid',
      invoice_date: todayIsoDate(),
      due_date: addDaysIsoDate(7),
      notes: '',
    });
    setItems([{ description: '', quantity: 1, unit_price: 0 }]);
    setModalOpen(true);
  };

  const openEdit = (inv: Invoice) => {
    setEditing(inv);
    setForm({
      customer_id: inv.customer_id || '',
      invoice_number: inv.invoice_number,
      customer_name: inv.customer_name,
      customer_email: inv.customer_email,
      customer_phone: inv.customer_phone,
      customer_address: inv.customer_address,
      currency: inv.currency,
      discount_amount: Number(inv.discount_amount),
      tax_label: inv.tax_label,
      tax_rate: Number(inv.tax_rate),
      status: inv.status,
      invoice_date: inv.invoice_date,
      due_date: inv.due_date,
      notes: inv.notes,
    });
    setItems(
      inv.invoice_items && inv.invoice_items.length > 0
        ? inv.invoice_items.map((i) => ({
            description: i.description,
            quantity: Number(i.quantity),
            unit_price: Number(i.unit_price),
          }))
        : [{ description: '', quantity: 1, unit_price: 0 }]
    );
    setModalOpen(true);
  };

  const liveTotals = calculateInvoiceTotals(items, form.discount_amount, form.tax_rate);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((i) => i.description.trim() && i.quantity > 0);
    if (validItems.length === 0) {
      toast.error('Add at least one invoice line item.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        business_id: activeBusiness.id,
        ...form,
        customer_id: form.customer_id || null,
        items: validItems,
      };
      if (editing) {
        const updated = await invoiceService.update(editing.id, payload);
        setInvoices((prev) => prev.map((inv) => (inv.id === updated.id ? updated : inv)));
        toast.success('Invoice updated.');
      } else {
        const created = await invoiceService.create(payload);
        setInvoices((prev) => [created, ...prev]);
        toast.success('Invoice created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await invoiceService.remove(id);
      setInvoices((prev) => prev.filter((i) => i.id !== id));
      toast.success('Invoice deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-bizora-cloud">Invoices</h1>
          <p className="text-sm text-bizora-ice">Configurable GST/tax rates, multi-currency billing, and PDF export.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={<Printer className="h-3.5 w-3.5" />} onClick={() => window.print()}>
            Print
          </Button>
          <Button onClick={openCreate} icon={<Plus className="h-4 w-4" />}>
            Create Invoice
          </Button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading invoices..." />
      ) : invoices.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No invoices yet"
          description="Create your first invoice and download it as a clean PDF."
          actionLabel="Create Invoice"
          onAction={openCreate}
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-bizora-steel bg-bizora-navy/60 text-left text-xs uppercase tracking-wider text-bizora-ice">
                <tr>
                  <th className="px-4 py-3">Invoice #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bizora-steel/40">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-bizora-steel/20">
                    <td className="px-4 py-3.5 font-medium text-bizora-cloud">{inv.invoice_number}</td>
                    <td className="px-4 py-3.5 text-bizora-ice">{inv.customer_name}</td>
                    <td className="px-4 py-3.5 text-bizora-ice whitespace-nowrap">{formatDate(inv.due_date)}</td>
                    <td className="px-4 py-3.5 font-semibold text-bizora-cloud whitespace-nowrap">
                      {formatCurrency(inv.total_amount, inv.currency)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill status={inv.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadInvoicePdf(activeBusiness, inv, inv.invoice_items || [])}
                          title="Download PDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(inv)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-300" onClick={() => handleDelete(inv.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Invoice' : 'Create Invoice'}
        maxWidth="2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Invoice Number"
              value={form.invoice_number}
              onChange={(e) => setForm({ ...form, invoice_number: e.target.value })}
              required
            />
            <Select
              label="Currency"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              options={SUPPORTED_CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} (${c.symbol})` }))}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as InvoiceStatus })}
              options={INVOICE_STATUSES.map((s) => ({ value: s, label: s }))}
            />
          </div>

          {customers.length > 0 && (
            <Select
              label="Pick Customer (Optional)"
              value={form.customer_id}
              onChange={(e) => {
                const picked = customers.find((c) => c.id === e.target.value);
                setForm({
                  ...form,
                  customer_id: e.target.value,
                  customer_name: picked ? picked.name : form.customer_name,
                  customer_email: picked ? picked.email : form.customer_email,
                  customer_phone: picked ? picked.phone : form.customer_phone,
                  customer_address: picked ? picked.address : form.customer_address,
                });
              }}
              options={[
                { value: '', label: '— Custom / New Customer —' },
                ...customers.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Customer Name" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} required />
            <Input label="Customer Email" type="email" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} />
            <Input label="Customer Phone" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} />
            <Input label="Customer Address" value={form.customer_address} onChange={(e) => setForm({ ...form, customer_address: e.target.value })} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input label="Invoice Date" type="date" value={form.invoice_date} onChange={(e) => setForm({ ...form, invoice_date: e.target.value })} required />
            <Input label="Due Date" type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} required />
          </div>

          <div className="border-t border-bizora-steel/50 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="bizora-label mb-0">Line Items</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setItems((prev) => [...prev, { description: '', quantity: 1, unit_price: 0 }])}
              >
                + Add Item
              </Button>
            </div>
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  placeholder="Item / service description"
                  value={item.description}
                  onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))}
                  className="bizora-input col-span-6"
                  required
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, quantity: Number(e.target.value) } : it)))}
                  className="bizora-input col-span-2"
                  required
                />
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Price"
                  value={item.unit_price}
                  onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, unit_price: Number(e.target.value) } : it)))}
                  className="bizora-input col-span-3"
                  required
                />
                <button
                  type="button"
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                  disabled={items.length === 1}
                  className="col-span-1 text-red-300 hover:text-red-200 disabled:opacity-30 flex justify-center"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-bizora-steel/50 pt-3">
            <Input label="Discount" type="number" min="0" step="0.01" value={String(form.discount_amount)} onChange={(e) => setForm({ ...form, discount_amount: Number(e.target.value) })} />
            <Input label="Tax Label" value={form.tax_label} onChange={(e) => setForm({ ...form, tax_label: e.target.value })} placeholder="GST" />
            <Input label="Tax Rate (%)" type="number" min="0" max="100" step="0.01" value={String(form.tax_rate)} onChange={(e) => setForm({ ...form, tax_rate: Number(e.target.value) })} />
          </div>

          <div className="rounded-xl bg-bizora-navy/80 border border-bizora-steel p-4 text-sm space-y-1">
            <div className="flex justify-between text-bizora-ice">
              <span>Subtotal</span>
              <span>{formatCurrency(liveTotals.subtotal, form.currency)}</span>
            </div>
            <div className="flex justify-between text-bizora-ice">
              <span>Discount</span>
              <span>- {formatCurrency(liveTotals.discount_amount, form.currency)}</span>
            </div>
            <div className="flex justify-between text-bizora-ice">
              <span>{form.tax_label || 'Tax'} ({form.tax_rate}%)</span>
              <span>{formatCurrency(liveTotals.tax_amount, form.currency)}</span>
            </div>
            <div className="flex justify-between font-bold text-bizora-cloud pt-2 border-t border-bizora-steel/60 text-base">
              <span>Total</span>
              <span>{formatCurrency(liveTotals.total_amount, form.currency)}</span>
            </div>
          </div>

          <Textarea label="Notes / Payment Terms" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Invoice</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
