import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { dashboardService } from '../services/dashboardService';
import { orderService } from '../services/orderService';
import { invoiceService } from '../services/invoiceService';
import { useAuth } from '../contexts/AuthContext';

const toneColor = {
  info: 'text-white/70',
  success: 'text-aurora',
  warning: 'text-ember',
};

export const VendorDashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    if (!user?.vendor?.id && user?.role !== 'ADMIN') return;

    const fetchData = async () => {
      const vendorId = user.role === 'ADMIN' ? undefined : user.vendor?.id;
      const cards = await dashboardService.getVendorSummary(vendorId);
      setSummary(cards);

      const [orderResp, invoiceResp] = await Promise.all([
        orderService.list({ vendorId, pageSize: 4 }),
        invoiceService.list({ vendorId, pageSize: 4 }),
      ]);

      setOrders(orderResp.items ?? []);
      setInvoices(invoiceResp.items ?? []);
    };

    fetchData();
  }, [user]);

  const statCards = useMemo(() => {
    if (!summary) return [];
    return [
      { label: 'Open orders', value: summary.openOrders },
      { label: 'Completed (30d)', value: summary.completedOrdersLast30 },
      { label: 'Pending invoices', value: summary.pendingInvoices },
      { label: 'Approved (30d)', value: summary.approvedInvoicesLast30 },
      { label: 'Outstanding amount', value: `$${Number(summary.outstandingAmount || 0).toLocaleString()}` },
    ];
  }, [summary]);

  return (
    <div className="pt-28 pb-20 px-4 max-w-5xl mx-auto">
      <Helmet>
        <title>Vendor Dashboard - Vendor Nexus</title>
      </Helmet>
      <div className="mb-10 text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-white/60">Vendor side</p>
        <h1 className="text-4xl font-display mt-2">Your suppliers deserve a show.</h1>
        <p className="text-white/60 mt-3">
          Live order and invoice data for {user?.vendor?.name || 'your vendor'}. Zero guesswork,
          just clear actions.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="glass-panel p-5"
          >
            <p className="text-xs uppercase tracking-[0.4em] text-white/50">{stat.label}</p>
            <p className="text-2xl font-display mt-2">{stat.value ?? 'â€”'}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50 mb-4">Recent orders</p>
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{order.referenceCode}</p>
                  <p className="text-sm text-white/60">{order.title}</p>
                </div>
                <p className="text-sm text-white/50">{order.status}</p>
              </div>
            ))}
            {orders.length === 0 && <p className="text-sm text-white/50">No orders yet.</p>}
          </div>
        </div>
        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50 mb-4">Invoices</p>
          <div className="space-y-4">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{invoice.invoiceNumber}</p>
                  <p className="text-sm text-white/60">{invoice.order?.referenceCode}</p>
                </div>
                <p className={`text-sm ${toneColor.success}`}>${Number(invoice.amount).toLocaleString()}</p>
              </div>
            ))}
            {invoices.length === 0 && <p className="text-sm text-white/50">No invoices yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
