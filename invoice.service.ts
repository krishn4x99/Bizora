import { supabase } from '@/lib/supabase';
import { Invoice, InvoiceItem, InvoiceStatus } from '@/types/database';

export interface SaveInvoiceInput {
  business_id: string;
  customer_id?: string | null;
  invoice_number: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  customer_address?: string;
  currency: string;
  discount_amount: number;
  tax_label: string;
  tax_rate: number;
  status: InvoiceStatus;
  invoice_date: string;
  due_date: string;
  notes?: string;
  items: Array<{ description: string; quantity: number; unit_price: number }>;
}

export function calculateInvoiceTotals(
  items: Array<{ quantity: number; unit_price: number }>,
  discountAmount: number,
  taxRate: number
) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  const safeDiscount = Math.min(Math.max(0, discountAmount), subtotal);
  const taxableBase = Math.max(0, subtotal - safeDiscount);
  const taxAmount = (taxableBase * Math.max(0, taxRate)) / 100;
  const totalAmount = taxableBase + taxAmount;
  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount_amount: Number(safeDiscount.toFixed(2)),
    tax_amount: Number(taxAmount.toFixed(2)),
    total_amount: Number(totalAmount.toFixed(2)),
  };
}

export const invoiceService = {
  async list(businessId: string): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*, invoice_items(*)')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Invoice[];
  },

  async create(input: SaveInvoiceInput): Promise<Invoice> {
    const totals = calculateInvoiceTotals(input.items, input.discount_amount, input.tax_rate);
    const { data: invoice, error } = await supabase
      .from('invoices')
      .insert({
        business_id: input.business_id,
        customer_id: input.customer_id ?? null,
        invoice_number: input.invoice_number.trim(),
        customer_name: input.customer_name.trim(),
        customer_email: input.customer_email?.trim() ?? '',
        customer_phone: input.customer_phone?.trim() ?? '',
        customer_address: input.customer_address?.trim() ?? '',
        currency: input.currency || 'INR',
        subtotal: totals.subtotal,
        discount_amount: totals.discount_amount,
        tax_label: input.tax_label.trim() || 'GST',
        tax_rate: input.tax_rate,
        tax_amount: totals.tax_amount,
        total_amount: totals.total_amount,
        status: input.status,
        invoice_date: input.invoice_date,
        due_date: input.due_date,
        notes: input.notes?.trim() ?? '',
      })
      .select('*')
      .single();

    if (error) throw error;

    const itemRows: Omit<InvoiceItem, 'id'>[] = input.items.map((item, idx) => ({
      invoice_id: invoice.id,
      description: item.description.trim(),
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: Number((item.quantity * item.unit_price).toFixed(2)),
      sort_order: idx,
    }));

    const { error: itemsErr } = await supabase.from('invoice_items').insert(itemRows);
    if (itemsErr) throw itemsErr;

    return { ...(invoice as Invoice), invoice_items: itemRows };
  },

  async update(id: string, input: SaveInvoiceInput): Promise<Invoice> {
    const totals = calculateInvoiceTotals(input.items, input.discount_amount, input.tax_rate);
    const { data: invoice, error } = await supabase
      .from('invoices')
      .update({
        customer_id: input.customer_id ?? null,
        invoice_number: input.invoice_number.trim(),
        customer_name: input.customer_name.trim(),
        customer_email: input.customer_email?.trim() ?? '',
        customer_phone: input.customer_phone?.trim() ?? '',
        customer_address: input.customer_address?.trim() ?? '',
        currency: input.currency || 'INR',
        subtotal: totals.subtotal,
        discount_amount: totals.discount_amount,
        tax_label: input.tax_label.trim() || 'GST',
        tax_rate: input.tax_rate,
        tax_amount: totals.tax_amount,
        total_amount: totals.total_amount,
        status: input.status,
        invoice_date: input.invoice_date,
        due_date: input.due_date,
        notes: input.notes?.trim() ?? '',
      })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;

    await supabase.from('invoice_items').delete().eq('invoice_id', id);
    const itemRows: Omit<InvoiceItem, 'id'>[] = input.items.map((item, idx) => ({
      invoice_id: id,
      description: item.description.trim(),
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: Number((item.quantity * item.unit_price).toFixed(2)),
      sort_order: idx,
    }));
    const { error: itemsErr } = await supabase.from('invoice_items').insert(itemRows);
    if (itemsErr) throw itemsErr;

    return { ...(invoice as Invoice), invoice_items: itemRows };
  },

  async updateStatus(id: string, status: InvoiceStatus): Promise<void> {
    const { error } = await supabase.from('invoices').update({ status }).eq('id', id);
    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('invoices').delete().eq('id', id);
    if (error) throw error;
  },
};
