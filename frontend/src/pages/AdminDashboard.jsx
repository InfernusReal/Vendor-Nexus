import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { invoiceService } from '../services/invoiceService';
import { activityLog } from '../data/demoData';
import { ActivityTimeline } from '../components/sections/ActivityTimeline';

const statusColor = {
  SUBMITTED: 'text-white/60',
  'UNDER_REVIEW': 'text-ember',
  APPROVED: 'text-aurora',
  REJECTED: 'text-red-400',
  PAID: 'text-nebula',
};

const statusTone = (status = '') => {
  if (['APPROVED', 'COMPLETED', 'PAID'].includes(status)) return 'success';
  if (['SUBMITTED', 'UNDER_REVIEW', 'AWAITING_VENDOR', 'AWAITING_APPROVAL'].includes(status)) return 'warning';
  return 'info';
};

export const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [approvals, setApprovals] = useState([]);
  const [trend, setTrend] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trendLoading, setTrendLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cards, invoices, adminTrend, adminActivity] = await Promise.all([
          dashboardService.getAdminSummary(),
          invoiceService.list({ status: 'UNDER_REVIEW', pageSize: 4 }),
          dashboardService.getAdminTrend(),
          dashboardService.getAdminActivity(),
        ]);
        setSummary(cards);
        setApprovals(invoices.items ?? []);
        setTrend(adminTrend ?? []);
        const timelineEntries = (adminActivity ?? []).map((entry) => ({
          title: entry.title,
          actor: `${entry.actor} • ${entry.status}`,
          timestamp: new Date(entry.timestamp).toLocaleString(),
          tone: statusTone(entry.status),
        }));
        setActivity(timelineEntries);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
        setTrendLoading(false);
      }
    };

    fetchData();
  }, []);

  const computedStats = useMemo(() => {
    if (!summary) return [];
    return [
      {
        label: 'Total vendors',
        value: summary.totalVendors?.toLocaleString(),
        delta: `${summary.pendingVendors} pending`,
      },
      {
        label: 'Active vendors',
        value: summary.activeVendors?.toLocaleString(),
        delta: `${summary.pendingVendors} awaiting approvals`,
      },
      {
        label: 'Open orders',
        value: summary.openOrders?.toLocaleString(),
        delta: `${summary.overdueOrders} overdue`,
      },
      {
        label: 'Outstanding invoices',
        value: `$${Number(summary.outstandingInvoiceAmount || 0).toLocaleString()}`,
        delta: `${summary.pendingInvoices} pending`,
      },
    ];
  }, [summary]);

  return (
    <div className="pt-28 pb-20 px-4 max-w-6xl mx-auto">
      <Helmet>
        <title>Admin Dashboard - Vendor Nexus</title>
      </Helmet>
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.4em] text-white/60">Admin view</p>
        <h1 className="text-4xl font-display mt-2">Drive procurement with cinematic precision.</h1>
        <p className="text-white/60 mt-3 max-w-3xl">
          Monitor vendors, orders, and invoices in real time. Every card below is fed directly from your
          production API.
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        {computedStats.map((stat) => (
          <div key={stat.label} className="glass-panel p-5">
            <p className="text-xs uppercase tracking-[0.4em] text-white/50">{stat.label}</p>
            <p className="text-3xl font-display mt-2">{stat.value || 'â€”'}</p>
            <p className="text-xs text-white/50">{stat.delta}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mt-8">
        {[
          { label: 'Create vendor', to: '/vendors' },
          { label: 'New order', to: '/orders' },
          { label: 'Review invoices', to: '/invoices' },
        ].map((action) => (
          <Link
            key={action.label}
            to={action.to}
            className="rounded-2xl border border-white/20 px-4 py-2 text-sm text-white/80 hover:bg-white/5"
          >
            {action.label}
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-6 mt-6">
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-white/50">Spend velocity</p>
              <p className="text-2xl font-display">
                {summary ? `$${Number(summary.outstandingInvoiceAmount || 0).toLocaleString()}` : '$â€”'}
              </p>
            </div>
            <span className="text-sm text-white/50">{summary ? `${summary.invoicesUnderReview} under review` : 'â€”'}</span>
          </div>
          <div className="w-full h-56 min-h-[14rem]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trend.length ? trend : [{ month: 'N/A', completedOrderValue: 0, paidInvoiceValue: 0 }]}
                margin={{ top: 20, right: 20, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="adminTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="invoiceTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} stroke="#a0aec0" />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(7,10,22,0.8)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                  formatter={(value, name) => [`$${Number(value).toLocaleString()}`, name]}
                />
                <Area
                  type="monotone"
                  dataKey="completedOrderValue"
                  name="Order value"
                  stroke="#ffffff"
                  fill="url(#adminTrend)"
                  strokeWidth={3}
                  activeDot={{ r: 5 }}
                />
                <Area
                  type="monotone"
                  dataKey="paidInvoiceValue"
                  name="Invoices paid"
                  stroke="#34d399"
                  fill="url(#invoiceTrend)"
                  strokeWidth={2}
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
            {trendLoading && <p className="text-xs text-white/50 mt-2">Loading trend…</p>}
          </div>
        </div>
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs uppercase tracking-[0.4em] text-white/50">Approvals queue</p>
            {loading && <p className="text-xs text-white/40">Refreshing...</p>}
          </div>
          <div className="space-y-4">
            {approvals.length === 0 && !loading && (
              <p className="text-sm text-white/50">No invoices waiting for review.</p>
            )}
            {approvals.map((invoice) => (
              <motion.div
                key={invoice.id}
                whileHover={{ scale: 1.01 }}
                className="flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold">{invoice.invoiceNumber}</p>
                  <p className="text-sm text-white/60">{invoice.vendor?.name}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm ${statusColor[invoice.status] || 'text-white/60'}`}>{invoice.status}</p>
                  <p className="font-display">${Number(invoice.amount).toLocaleString()}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <ActivityTimeline entries={activity.length ? activity : undefined} />
    </div>
  );
};
