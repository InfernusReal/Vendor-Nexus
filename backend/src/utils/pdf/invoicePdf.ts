import PDFDocument from 'pdfkit';
import { Response } from 'express';
import { Invoice, Vendor, Order } from '@prisma/client';

type InvoiceForPdf = Invoice & {
  vendor: Pick<Vendor, 'name' | 'country' | 'city' | 'industry'>;
  order: Pick<Order, 'referenceCode' | 'title' | 'description' | 'dueDate'>;
};

export const streamInvoicePdf = (invoice: InvoiceForPdf, res: Response) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);

  doc.pipe(res);

  doc
    .fontSize(24)
    .fillColor('#111827')
    .text('Vendor Nexus', { align: 'right' })
    .moveDown(0.5)
    .fontSize(14)
    .fillColor('#6b7280')
    .text('Enterprise Vendor Portal', { align: 'right' });

  doc
    .moveDown(1.5)
    .fontSize(20)
    .fillColor('#111827')
    .text('Invoice', { align: 'left' })
    .fontSize(12)
    .text(`Invoice #: ${invoice.invoiceNumber}`)
    .text(`Order ref: ${invoice.order.referenceCode}`)
    .text(`Submitted: ${invoice.submittedAt.toDateString()}`)
    .text(`Status: ${invoice.status}`);

  doc
    .moveDown()
    .fontSize(14)
    .fillColor('#111827')
    .text('Bill To', { underline: true })
    .moveDown(0.5)
    .fontSize(12)
    .fillColor('#1f2937')
    .text(invoice.vendor.name)
    .text(invoice.vendor.industry || '—')
    .text([invoice.vendor.city, invoice.vendor.country].filter(Boolean).join(', ') || '—');

  doc
    .moveDown(1)
    .fontSize(14)
    .fillColor('#111827')
    .text('Order Details', { underline: true })
    .moveDown(0.5)
    .fontSize(12)
    .fillColor('#1f2937')
    .text(`Title: ${invoice.order.title}`)
    .text(`Due date: ${invoice.order.dueDate ? new Date(invoice.order.dueDate).toDateString() : '—'}`)
    .moveDown(0.2)
    .text('Description:')
    .font('Helvetica-Oblique')
    .text(invoice.order.description || '—')
    .font('Helvetica');

  doc
    .moveDown(1)
    .fontSize(14)
    .fillColor('#111827')
    .text('Totals', { underline: true })
    .moveDown(0.5)
    .fontSize(12)
    .fillColor('#1f2937')
    .text(`Amount: ${invoice.currency} ${Number(invoice.amount).toFixed(2)}`)
    .text(`Approved: ${invoice.approvedAt ? invoice.approvedAt.toDateString() : 'Pending'}`)
    .text(`Paid: ${invoice.paidAt ? invoice.paidAt.toDateString() : 'Pending'}`)
    .text(
      `Vendor payment confirmation: ${
        invoice.vendorPaymentConfirmedAt ? invoice.vendorPaymentConfirmedAt.toDateString() : 'Pending'
      }`,
    );

  if (invoice.notes) {
    doc
      .moveDown(1)
      .fontSize(12)
      .fillColor('#111827')
      .text('Notes', { underline: true })
      .moveDown(0.3)
      .font('Helvetica-Oblique')
      .fillColor('#1f2937')
      .text(invoice.notes);
  }

  doc.end();
};
