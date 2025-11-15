import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Hero } from '../components/landing/Hero';
import { FeatureShowcase } from '../components/landing/FeatureShowcase';
import { AdminShowcase } from '../components/dashboard/AdminShowcase';
import { VendorShowcase } from '../components/dashboard/VendorShowcase';

export const LandingPage = () => (
  <>
    <Helmet>
      <title>Vendor Nexus - Vendor Portal Experience</title>
      <meta
        name="description"
        content="A cinematic vendor portal built with GSAP, Framer Motion, and enterprise dashboards."
      />
    </Helmet>
    <Hero />
    <FeatureShowcase />
    <AdminShowcase />
    <VendorShowcase />
    <section className="py-24">
      <div className="max-w-4xl mx-auto text-center px-4">
        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-4xl font-display"
        >
          Want the full admin-to-vendor mic drop?
        </motion.h3>
        <p className="text-white/70 mt-4">
          Kick off with seeded data, orchestrated statuses, and immediate wow. We already built the
          story â€” you just present it.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <button className="px-8 py-3 rounded-full bg-white text-black shadow-glam font-semibold">
            Book live walkthrough
          </button>
          <button className="px-8 py-3 rounded-full border border-white/30 font-semibold text-white/80">
            Download checklist
          </button>
        </div>
      </div>
    </section>
  </>
);
