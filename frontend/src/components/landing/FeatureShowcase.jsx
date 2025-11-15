import { motion } from 'framer-motion';
import { featurePillars, testimonials } from '../../data/demoData';
import { ActivityTimeline } from '../sections/ActivityTimeline';

export const FeatureShowcase = () => (
  <section className="relative py-24 bg-obsidian-900 border-t border-white/5 overflow-hidden">
    <div className="section-stars" />
    <div className="relative max-w-6xl mx-auto px-4">
      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-white/60">Why buyers say yes</p>
          <h2 className="text-4xl font-display mt-3">Sensational UI. Ruthless automation.</h2>
          <p className="mt-4 text-white/70 max-w-2xl">
            Every block on this portal is demo-fueled â€” seed data, hyperreal motion, and meaningful
            filters. Jump from vendor dossier to invoice timeline without dropping the vibe.
          </p>

          <div className="mt-10 space-y-6">
            {featurePillars.map((pillar, idx) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.15 }}
                viewport={{ once: true }}
                className="p-6 rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02]"
              >
                <p className={`text-xs uppercase tracking-[0.4em] ${pillar.accentClass ?? 'text-aurora'}`}>
                  0{idx + 1}
                </p>
                <h3 className="text-2xl font-display mt-3">{pillar.title}</h3>
                <p className="text-white/70 mt-2">{pillar.copy}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <ActivityTimeline />
          <div className="glass-panel p-6 space-y-6">
            {testimonials.map((item) => (
              <div key={item.name}>
                <p className="text-lg text-white/80">â€œ{item.quote}â€</p>
                <p className="text-sm text-white/50 mt-2">{item.name} â€” {item.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);
