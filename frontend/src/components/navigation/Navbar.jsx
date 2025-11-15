import { useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const baseNav = [{ label: 'Platform', to: '/' }];

const navByRole = {
  ADMIN: [
    { label: 'Admin', to: '/admin' },
    { label: 'Vendor', to: '/vendor' },
  ],
  VENDOR_USER: [{ label: 'Vendor', to: '/vendor' }],
};

export const Navbar = ({ embedded = false }) => {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navItems = useMemo(() => {
    if (user?.role) {
      return [...baseNav, ...(navByRole[user.role] ?? [])];
    }
    return baseNav;
  }, [user?.role]);

  const wrapperClass = embedded ? 'relative z-30 w-full' : 'fixed top-0 inset-x-0 z-40';
  const containerClass = embedded ? '' : 'max-w-6xl mx-auto px-4 pt-6';
  const mobileSheetClass = embedded ? 'md:hidden glass-panel mt-2 px-6 py-4 space-y-4' : 'md:hidden glass-panel mx-4 mt-2 px-6 py-4 space-y-4';

  return (
    <header className={wrapperClass}>
      <div className={containerClass}>
        <nav className={`glass-panel flex items-center justify-between px-6 py-4 shadow-glow ${embedded ? 'mb-10' : ''}`}>
          <Link to="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-xl font-bold text-white">
              V
            </div>
            <div>
              <p className="font-display text-lg tracking-wide text-white">Vendor Nexus</p>
              <p className="text-xs text-white/60 -mt-1">Portal OS</p>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-10">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm uppercase tracking-[0.2em] ${
                    isActive ? 'text-white' : 'text-white/60'
                  }`}
              >
                {item.label}
              </NavLink>
            ))}
            {isAuthenticated ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-full px-6 py-2 text-sm font-semibold bg-white/10 border border-white/30 text-white"
              >
                <LogOut size={16} />
                Sign out {user?.name?.split(' ')[0] || ''}
              </motion.button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full px-6 py-2 text-sm font-semibold shadow-glow bg-white text-black"
              >
                <Sparkles size={16} />
                Sign in
              </Link>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-full bg-white/10"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={mobileSheetClass}
          >
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="block text-white/80 text-sm tracking-[0.3em]"
              >
                {item.label}
              </NavLink>
            ))}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
                className="w-full rounded-2xl bg-white/10 border border-white/20 text-sm py-2"
              >
                Sign out
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="w-full inline-flex justify-center rounded-2xl bg-white text-black py-2 text-sm font-semibold"
              >
                Launch Console
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
