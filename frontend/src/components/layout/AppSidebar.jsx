import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  Building2,
  ShoppingBag,
  Receipt,
  UserSquare2,
  Users,
  Settings,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../utils/cn';

const adminNav = [
  { label: 'Home', to: '/', icon: Home, meta: 'Portal' },
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, meta: 'Command' },
  { label: 'Vendors', to: '/vendors', icon: Building2, meta: 'Network' },
  { label: 'Orders', to: '/orders', icon: ShoppingBag, meta: 'Pipeline' },
  { label: 'Invoices', to: '/invoices', icon: Receipt, meta: 'Finance' },
  { label: 'Profile', to: '/profile', icon: UserSquare2, meta: 'Identity' },
  { label: 'Users', to: '/users', icon: Users, meta: 'Directory' },
  { label: 'Settings', to: '/settings', icon: Settings, meta: 'Controls' },
];

const vendorNav = [
  { label: 'Home', to: '/', icon: Home, meta: 'Portal' },
  { label: 'Dashboard', to: '/vendor', icon: LayoutDashboard, meta: 'Command' },
  { label: 'Orders', to: '/orders', icon: ShoppingBag, meta: 'Pipeline' },
  { label: 'Invoices', to: '/invoices', icon: Receipt, meta: 'Finance' },
  { label: 'Profile', to: '/profile', icon: UserSquare2, meta: 'Identity' },
];

export const AppSidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const isVendorContext = location.pathname.startsWith('/vendor');
  const navItems = isVendorContext ? vendorNav : (user?.role === 'ADMIN' ? adminNav : vendorNav);

  return (
    <aside className="hidden lg:flex w-72 flex-col sticky top-28 h-[calc(100vh-7rem)] rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/80 via-black/70 to-black/80 backdrop-blur-3xl shadow-[0_0_45px_rgba(0,0,0,0.35)] overflow-hidden">
      <div className="relative p-6 border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-transparent blur-3xl" />
        <div className="relative">
          <p className="text-[11px] uppercase tracking-[0.55em] text-white/50">Navigation</p>
          <p className="mt-2 text-xl font-semibold text-white">Mission Control</p>
          <p className="text-sm text-white/50">Operate the entire vendor OS</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to} className="block">
              {({ isActive }) => (
                <div
                  className={cn(
                    'group flex items-center gap-4 rounded-3xl px-4 py-3 text-sm font-semibold transition-all border border-transparent',
                    isActive
                      ? 'bg-white text-black shadow-[0_8px_32px_rgba(255,255,255,0.2)] border-white/40'
                      : 'text-white/70 hover:text-white hover:border-white/15 hover:bg-white/5',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-2xl border text-xs transition-all',
                      isActive
                        ? 'bg-black/5 border-black/10 text-black'
                        : 'bg-white/5 border-white/10 text-white/60 group-hover:text-white group-hover:border-white/30',
                    )}
                  >
                    <Icon size={18} />
                  </span>
                  <div className="flex-1 text-left">
                    <p className="font-semibold tracking-wide">{item.label}</p>
                    <p
                      className={cn(
                        'text-[11px] uppercase tracking-[0.35em]',
                        isActive ? 'text-black/60' : 'text-white/35 group-hover:text-white/60',
                      )}
                    >
                      {item.meta}
                    </p>
                  </div>
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {user && (
        <div className="p-6 border-t border-white/10 bg-gradient-to-r from-white/10 via-white/5 to-transparent">
          <p className="text-[11px] uppercase tracking-[0.45em] text-white/45">Signed in as</p>
          <p className="text-white mt-3 text-lg font-semibold">{user.name}</p>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/30 px-3 py-1 text-[11px] uppercase tracking-[0.35em] text-white/80">
            <UserCog size={14} />
            {user.role}
          </div>
        </div>
      )}
    </aside>
  );
};
