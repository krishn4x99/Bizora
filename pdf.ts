import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Business, Invoice, InvoiceItem } from '@/types/database';
import { formatCurrency } from './currencies';
import { formatDate } from './utils';

export function downloadInvoicePdf(business: Business, invoice: Invoice, items: InvoiceItem[]): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header band in Bizora Deep Navy
  doc.setFillColor(6, 20, 27);
  doc.rect(0, 0, pageWidth, 110, 'F');

  doc.setTextColor(204, 208, 207);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(business.name, 40, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(155, 168, 171);
  const bizMetaLines = [
    business.address,
    [business.phone, business.email].filter(Boolean).join('  •  '),
    business.tax_registration_no ? `Tax ID / GSTIN: ${business.tax_registration_no}` : '',
  ].filter(Boolean);
  bizMetaLines.forEach((line, idx) => doc.text(line, 40, 66 + idx * 13));

  // INVOICE label right
  doc.setTextColor(204, 208, 207);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('INVOICE', pageWidth - 40, 48, { align: 'right' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(155, 168, 171);
  doc.text(`#${invoice.invoice_number}`, pageWidth - 40, 66, { align: 'right' });
  doc.text(`Status: ${invoice.status.toUpperCase()}`, pageWidth - 40, 81, { align: 'right' });

  // Bill To + Dates section
  let y = 140;
  doc.setTextColor(74, 92, 106);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('BILL TO', 40, y);
  doc.text('INVOICE DETAILS', pageWidth - 200, y);

  y += 16;
  doc.setTextColor(17, 33, 45);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(invoice.customer_name, 40, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(37, 55, 69);
  const custLines = [invoice.customer_address, invoice.customer_phone, invoice.customer_email].filter(Boolean);
  custLines.forEach((line, idx) => doc.text(line, 40, y + 15 + idx * 13));

  doc.text(`Invoice Date: ${formatDate(invoice.invoice_date)}`, pageWidth - 200, y);
  doc.text(`Due Date: ${formatDate(invoice.due_date)}`, pageWidth - 200, y + 15);
  doc.text(`Currency: ${invoice.currency}`, pageWidth - 200, y + 30);

  // Items table
  const tableStartY = Math.max(y + 62, y + 18 + custLines.length * 14 + 14);
  autoTable(doc, {
    startY: tableStartY,
    head: [['Description', 'Qty', 'Unit Price', 'Amount']],
    body: items.map((item) => [
      item.description,
      String(item.quantity),
      formatCurrency(item.unit_price, invoice.currency),
      formatCurrency(item.line_total, invoice.currency),
    ]),
    headStyles: {
      fillColor: [17, 33, 45],
      textColor: [204, 208, 207],
      fontStyle: 'bold',
      fontSize: 9.5,
    },
    bodyStyles: {
      textColor: [6, 20, 27],
      fontSize: 9.5,
    },
    alternateRowStyles: {
      fillColor: [242, 244, 245],
    },
    columnStyles: {
      1: { halign: 'right', cellWidth: 60 },
      2: { halign: 'right', cellWidth: 100 },
      3: { halign: 'right', cellWidth: 105 },
    },
    margin: { left: 40, right: 40 },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? tableStartY + 120;
  let sumY = finalY + 28;
  const labelX = pageWidth - 210;
  const valX = pageWidth - 40;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(37, 55, 69);

  doc.text('Subtotal', labelX, sumY);
  doc.text(formatCurrency(invoice.subtotal, invoice.currency), valX, sumY, { align: 'right' });

  if (invoice.discount_amount > 0) {
    sumY += 18;
    doc.text('Discount', labelX, sumY);
    doc.text(`- ${formatCurrency(invoice.discount_amount, invoice.currency)}`, valX, sumY, { align: 'right' });
  }

  if (invoice.tax_rate > 0 || invoice.tax_amount > 0) {
    sumY += 18;
    doc.text(`${invoice.tax_label || 'Tax'} (${invoice.tax_rate}%)`, labelX, sumY);
    doc.text(formatCurrency(invoice.tax_amount, invoice.currency), valX, sumY, { align: 'right' });
  }

  sumY += 14;
  doc.setDrawColor(74, 92, 106);
  doc.line(labelX, sumY, valX, sumY);

  sumY += 20;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(6, 20, 27);
  doc.text('Total Amount', labelX, sumY);
  doc.text(formatCurrency(invoice.total_amount, invoice.currency), valX, sumY, { align: 'right' });

  if (invoice.notes) {
    const notesY = Math.max(finalY + 28, sumY + 38);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(74, 92, 106);
    doc.text('NOTES', 40, notesY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(37, 55, 69);
    const wrapped = doc.splitTextToSize(invoice.notes, pageWidth - 80);
    doc.text(wrapped, 40, notesY + 15);
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 32;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(155, 168, 171);
  doc.text('Generated with Bizora — Your Business. Simplified.', pageWidth / 2, footerY, {
    align: 'center',
  });

  doc.save(`${invoice.invoice_number.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`);
}
