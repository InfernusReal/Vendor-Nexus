import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { heroMetrics } from '../../data/demoData';
import { useFloatingOrbs } from '../../hooks/useFloatingOrbs';
import { useMouseParallax } from '../../hooks/useMouseParallax';
import { Navbar } from '../navigation/Navbar';

export const Hero = () => {
  const orbRefs = [useRef(null), useRef(null), useRef(null)];
  useFloatingOrbs(orbRefs);
  const heroShift = useMouseParallax(18);
  const metricsShift = { x: heroShift.x * 0.6, y: heroShift.y * 0.6 };

  return (
    <section className="relative overflow-hidden pt-12 pb-28 text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="relative max-w-6xl mx-auto px-4 flex flex-col gap-14">
        <Navbar embedded />
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70 self-start"
        >
          <Sparkles size={14} />
          Vendor OS for bold operators
        </motion.span>

        <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
          <motion.div style={{ x: heroShift.x, y: heroShift.y }}>
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-5xl md:text-6xl font-display leading-tight text-white"
            >
              Sexy procurement. Ruthless compliance. Demo-ready every time.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="mt-6 text-lg text-white/80 max-w-2xl"
            >
              Show prospects the admin + vendor duality in one click. Live KPIs, cinematic motion,
              and narrative dashboards built to close seven-figure deals.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-10 flex flex-wrap gap-4"
            >
              <button className="px-8 py-3 rounded-full font-semibold shadow-glam bg-white text-black">
                Launch Live Demo
              </button>
              <button className="px-8 py-3 rounded-full border border-white/30 font-semibold text-white/80 hover:text-white">
                Watch 90s Trailer
              </button>
            </motion.div>
            <div className="mt-8 flex items-center gap-3 text-sm text-white/70">
              <ShieldCheck className="text-aurora" size={18} />
              SOC 2 Type II + GDPR alignment out of the box.
            </div>
          </motion.div>

          <motion.div
            className="relative p-8 rounded-[30px] bg-black/70 border border-white/5"
            style={{ x: metricsShift.x, y: metricsShift.y }}
          >
            <div className="absolute -top-10 -right-14 h-48 w-48 bg-aurora/60 rounded-full blur-3xl" ref={orbRefs[0]} />
            <div className="absolute -bottom-24 -left-6 h-44 w-44 bg-nebula/35 rounded-full blur-3xl" ref={orbRefs[1]} />
            <div className="absolute top-1/3 left-1/3 h-32 w-32 bg-charcoal-500/20 rounded-full blur-3xl" ref={orbRefs[2]} />
            <div className="relative space-y-6">
              {heroMetrics.map((metric) => (
                <motion.div
                  key={metric.label}
                  whileHover={{ scale: 1.03 }}
                  className="p-5 rounded-2xl bg-white/5 border border-white/10"
                >
                  <p className="text-sm text-white/50 uppercase tracking-[0.3em]">{metric.label}</p>
                  <p className="text-3xl font-display mt-2 text-white">{metric.value}</p>
                  <p className="text-xs text-white/60 mt-1">{metric.trend}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
      <div className="hero-fade" />
    </section>
  );
};
