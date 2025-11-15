import { useEffect, useState } from 'react';
import { invoiceService } from '../../services/invoiceService';
import { SlideOver } from '../../components/common/SlideOver';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../contexts/AuthContext';

const statusOptions = ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PAID'];

export const InvoicesPage = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [vendorPaymentLoading, setVendorPaymentLoading] = useState(false);
  const [vendorPaymentError, setVendorPaymentError] = useState(null);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const response = await invoiceService.list(filters);
      setInvoices(response.items ?? []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [filters]);

  const openDetail = async (invoiceId) => {
    try {
      const detail = await invoiceService.details(invoiceId);
      setSelectedInvoice(detail);
      setDrawerOpen(true);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!selectedInvoice) return;
    await invoiceService.updateStatus(selectedInvoice.id, { status: newStatus });
    await fetchInvoices();
    const updated = await invoiceService.details(selectedInvoice.id);
    setSelectedInvoice(updated);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/60">Invoices</p>
          <h1 className="text-3xl font-display">Billing</h1>
        </div>
        <div className="flex gap-3">
          <input
            type="search"
            placeholder="Search..."
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
            className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
          />
          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
            className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
          >
            <option value="">All statuses</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="hidden md:grid grid-cols-[1.3fr_1fr_1fr_1fr_1fr] px-6 py-3 text-xs uppercase tracking-[0.3em] text-white/40 border-b border-white/5">
          <span>Invoice</span>
          <span>Vendor</span>
          <span>Order</span>
          <span>Status</span>
          <span>Amount</span>
        </div>
        <div className="divide-y divide-white/5">
          {loading && <p className="px-6 py-6 text-white/60">Loading...</p>}
          {!loading && invoices.length === 0 && <p className="px-6 py-6 text-white/60">No invoices found.</p>}
          {invoices.map((invoice) => (
            <button
              type="button"
              key={invoice.id}
              onClick={() => openDetail(invoice.id)}
              className="w-full text-left px-6 py-4 hover:bg-white/5 transition grid md:grid-cols-[1.3fr_1fr_1fr_1fr_1fr] gap-4 text-sm"
            >
              <div>
                <p className="font-semibold">{invoice.invoiceNumber}</p>
                <p className="text-white/60 text-xs">
                  Submitted {invoice.submittedAt ? new Date(invoice.submittedAt).toLocaleDateString() : '--'}
                </p>
              </div>
              <p className="text-white/70">{invoice.vendor?.name || '--'}</p>
              <p className="text-white/70">{invoice.order?.referenceCode || '--'}</p>
              <span className="text-xs uppercase tracking-[0.3em] text-white/60">{invoice.status}</span>
              <p className="text-white/70">${Number(invoice.amount).toLocaleString()}</p>
            </button>
          ))}
        </div>
      </div>

      <SlideOver title="Invoice detail" open={drawerOpen} onClose={() => setDrawerOpen(false)} width="480px">
        {selectedInvoice ? (
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/60">Invoice</p>
              <p className="text-2xl font-display">{selectedInvoice.invoiceNumber}</p>
              <p className="text-white/60 text-sm">{selectedInvoice.vendor?.name}</p>
            </div>

            <StatusBadge status={selectedInvoice.status} />

            <div className="space-y-2 text-sm text-white/70">
              <p><span className="text-white/40">Related order:</span> {selectedInvoice.order?.referenceCode || '--'}</p>
              <p><span className="text-white/40">Amount:</span> ${Number(selectedInvoice.amount).toLocaleString()}</p>
              <p><span className="text-white/40">Submitted:</span> {selectedInvoice.submittedAt ? new Date(selectedInvoice.submittedAt).toLocaleDateString() : '--'}</p>
              <p><span className="text-white/40">Approved:</span> {selectedInvoice.approvedAt ? new Date(selectedInvoice.approvedAt).toLocaleDateString() : '--'}</p>
              <p><span className="text-white/40">Paid:</span> {selectedInvoice.paidAt ? new Date(selectedInvoice.paidAt).toLocaleDateString() : '--'}</p>
              <p><span className="text-white/40">Vendor confirmed payment:</span> {selectedInvoice.vendorPaymentConfirmedAt ? new Date(selectedInvoice.vendorPaymentConfirmedAt).toLocaleDateString() : 'Pending'}</p>
            </div>

            {selectedInvoice.rejectedReason && (
              <div className="rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                Rejection note: {selectedInvoice.rejectedReason}
              </div>
            )}

            {user?.role === 'ADMIN' && (
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">Update status</p>
                <select
                  value={selectedInvoice.status}
                  onChange={(event) => handleStatusChange(event.target.value)}
                  className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm"
                >
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              disabled={downloading}
              onClick={async () => {
                if (!selectedInvoice) return;
                setDownloading(true);
                try {
                  const blob = await invoiceService.downloadPdf(selectedInvoice.id);
                  const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `${selectedInvoice.invoiceNumber}.pdf`;
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                  window.URL.revokeObjectURL(url);
                } catch (error) {
                  console.error(error);
                } finally {
                  setDownloading(false);
                }
              }}
              className="w-full rounded-2xl border border-white/20 py-3 text-sm font-semibold text-white/80 hover:bg-white/10 disabled:opacity-60"
            >
              {downloading ? 'Preparing PDF...' : 'Download PDF'}
            </button>

            {user?.role === 'VENDOR_USER'
              && selectedInvoice.status === 'PAID'
              && !selectedInvoice.vendorPaymentConfirmedAt && (
                <div className="space-y-2">
                  {vendorPaymentError && <p className="text-sm text-red-400">{vendorPaymentError}</p>}
                  <button
                    type="button"
                    disabled={vendorPaymentLoading}
                    onClick={async () => {
                      if (!selectedInvoice) return;
                      setVendorPaymentLoading(true);
                      setVendorPaymentError(null);
                      try {
                        await invoiceService.confirmVendorPayment(selectedInvoice.id);
                        await fetchInvoices();
                        const updated = await invoiceService.details(selectedInvoice.id);
                        setSelectedInvoice(updated);
                      } catch (error) {
                        setVendorPaymentError(error.response?.data?.message || 'Unable to confirm payment');
                      } finally {
                        setVendorPaymentLoading(false);
                      }
                    }}
                    className="w-full rounded-2xl bg-white text-black py-3 font-semibold disabled:opacity-60"
                  >
                    {vendorPaymentLoading ? 'Submitting...' : 'Confirm payment received'}
                  </button>
                </div>
            )}
          </div>
        ) : (
          <p className="text-white/60 text-sm">Loading invoice...</p>
        )}
      </SlideOver>
    </div>
  );
};
