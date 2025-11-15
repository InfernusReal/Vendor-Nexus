import { motion } from 'framer-motion';
import { activityLog } from '../../data/demoData';

const toneMap = {
  success: 'text-aurora',
  warning: 'text-ember',
  info: 'text-graphite',
};

export const ActivityTimeline = ({ entries = activityLog }) => (
  <div className="glass-panel p-6">
    <p className="text-xs uppercase tracking-[0.4em] text-white/50">Live Activity</p>
    <ul className="mt-4 space-y-4">
      {entries.map((entry, idx) => (
        <motion.li
          key={entry.title}
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: idx * 0.1 }}
          className="flex gap-4"
        >
          <div className="w-2 rounded-full bg-gradient-to-b from-charcoal-500 to-aurora" />
          <div>
            <p className={`font-semibold ${toneMap[entry.tone] || toneMap.info}`}>{entry.title}</p>
            <p className="text-sm text-white/60">{entry.actor}</p>
            <p className="text-xs text-white/40 mt-1">{entry.timestamp}</p>
          </div>
        </motion.li>
      ))}
    </ul>
  </div>
);
