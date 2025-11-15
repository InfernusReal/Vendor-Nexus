import { motion } from 'framer-motion';
import { vendorPulse } from '../../data/demoData';

const awaiting = [
  { title: 'PO-9150 - Awaiting docs', amount: '$54,800', due: 'in 5 days' },
  { title: 'INV-20411 - Under review', amount: '$18,200', due: 'Finance reviewing' },
];

export const VendorShowcase = () => (
  <section className="py-20 bg-obsidian-900 border-t border-white/5">
    <div className="max-w-6xl mx-auto px-4 glass-panel p-8">
      <div className="flex flex-col md:flex-row justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Vendor POV</p>
          <h2 className="text-3xl font-display">Vibes mirrored for the supplier side.</h2>
          <p className="text-white/70 mt-3 max-w-xl">
            Vendors see only what they should â€” but the same electric energy. Quick actions,
            magnetic insights, and payments clarity boost adoption on day one.
          </p>
        </div>
        <button className="self-start px-5 py-2 rounded-full border border-white/20 text-sm">
          Invite vendor user
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-10">
        <div className="space-y-4">
          {vendorPulse.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="p-5 rounded-2xl bg-white/5 border border-white/10"
            >
              <p className="text-xs uppercase tracking-[0.4em] text-white/50">{item.label}</p>
              <p className="text-2xl font-display mt-2">{item.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="space-y-4">
          {awaiting.map((card) => (
            <div key={card.title} className="p-5 rounded-2xl bg-gradient-to-br from-nebula/20 to-charcoal-500/10 border border-white/10">
              <p className="font-semibold">{card.title}</p>
              <p className="text-xl font-display">{card.amount}</p>
              <p className="text-sm text-white/60">{card.due}</p>
              <div className="mt-4 flex gap-3">
                <button className="px-4 py-2 rounded-full text-sm bg-white/10">View details</button>
                <button className="px-4 py-2 rounded-full text-sm border border-white/20">Upload docs</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);
