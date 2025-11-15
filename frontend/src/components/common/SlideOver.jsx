import { motion, AnimatePresence } from 'framer-motion';

export const SlideOver = ({ title, open, onClose, children, width = '420px' }) => (
  <AnimatePresence>
    {open && (
      <>
        <motion.div
          className="fixed inset-0 bg-black/60 z-40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div
          className="fixed top-0 right-0 bottom-0 z-50 bg-black/90 border-l border-white/10 backdrop-blur-2xl"
          style={{ width }}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <h3 className="text-lg font-display">{title}</h3>
            <button type="button" onClick={onClose} className="text-white/60 hover:text-white">
              Close
            </button>
          </div>
          <div className="overflow-y-auto h-full px-6 py-6">{children}</div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);
