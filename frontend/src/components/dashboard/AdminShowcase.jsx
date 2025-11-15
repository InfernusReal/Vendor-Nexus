import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { adminStats, invoiceTrend } from '../../data/demoData';
import { ActivityTimeline } from '../sections/ActivityTimeline';

const orders = [
  { ref: 'PO-9821', vendor: 'Luna Freight', amount: '$142K', stage: 'awaiting_approval' },
  { ref: 'PO-9818', vendor: 'Nova Fiber', amount: '$63K', stage: 'in_progress' },
  { ref: 'PO-9813', vendor: 'Atlas Marine', amount: '$212K', stage: 'awaiting_vendor' },
];

const badgeTone = {
  awaiting_approval: 'bg-amber-500/15 text-ember',
  in_progress: 'bg-charcoal-500/40 text-aurora',
  awaiting_vendor: 'bg-white/10 text-white/70',
};

export const AdminShowcase = () => (
  <section className="py-20 bg-obsidian-900 border-t border-white/5">
    <div className="max-w-6xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-end gap-4 justify-between mb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Admin cockpit</p>
          <h2 className="text-4xl font-display">Command KPIs. Spark delight.</h2>
        </div>
        <button className="px-5 py-2 rounded-full border border-white/20 text-sm">Switch to vendor view</button>
      </div>

      <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8">
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-4">
            {adminStats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-panel p-5"
              >
                <p className="text-xs uppercase tracking-[0.4em] text-white/50">{stat.label}</p>
                <p className="text-3xl font-display mt-2">{stat.value}</p>
                <p className="text-sm text-aurora">{stat.delta}</p>
              </motion.div>
            ))}
          </div>

          <div className="glass-panel p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-white/50">Invoice momentum</p>
                <p className="text-2xl font-display">+$2.6M pipeline</p>
              </div>
              <span className="text-sm text-aurora">+14% vs last qtr</span>
            </div>
            <div className="w-full h-40 min-h-[10rem]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={invoiceTrend}>
                  <defs>
                    <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5ff5ff" stopOpacity={0.9} />
                      <stop offset="95%" stopColor="#5ff5ff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} stroke="#7fd2ff" />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(7,10,22,0.8)',
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                  />
                  <Area dataKey="value" stroke="#5ff5ff" fill="url(#colorTrend)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs uppercase tracking-[0.4em] text-white/50">Orders in motion</p>
              <button className="text-xs text-white/60 uppercase tracking-[0.3em]">view all</button>
            </div>
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.ref} className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{order.ref}</p>
                    <p className="text-sm text-white/60">{order.vendor}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display">{order.amount}</p>
                    <span className={`text-xs px-3 py-1 rounded-full ${badgeTone[order.stage]}`}>
                      {order.stage.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <ActivityTimeline />
          <div className="glass-panel p-6">
            <p className="text-xs uppercase tracking-[0.4em] text-white/50">Audit ready exports</p>
            <p className="text-white/70 mt-3">
              One click CSV, JSON, or branded PDF for every vendor, invoice, or SLA trail. Toggle
              internal notes visibility before you send.
            </p>
            <button className="mt-6 w-full py-3 rounded-2xl bg-white/10 text-sm uppercase tracking-[0.3em]">
              Trigger export
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
);
