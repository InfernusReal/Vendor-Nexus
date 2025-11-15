import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/navigation/Footer';
import { GalaxyBackground } from './components/visuals/GalaxyBackground';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { useAuth } from './contexts/AuthContext';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((module) => ({ default: module.LandingPage })),
);
const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((module) => ({ default: module.AdminDashboard })),
);
const VendorDashboard = lazy(() =>
  import('./pages/VendorDashboard').then((module) => ({ default: module.VendorDashboard })),
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })),
);
const VendorsPage = lazy(() =>
  import('./pages/vendors/VendorsPage').then((module) => ({ default: module.VendorsPage })),
);
const VendorProfile = lazy(() =>
  import('./pages/vendors/VendorProfile').then((module) => ({ default: module.VendorProfile })),
);
const OrdersPage = lazy(() =>
  import('./pages/orders/OrdersPage').then((module) => ({ default: module.OrdersPage })),
);
const InvoicesPage = lazy(() =>
  import('./pages/invoices/InvoicesPage').then((module) => ({ default: module.InvoicesPage })),
);
const UsersPage = lazy(() =>
  import('./pages/users/UsersPage').then((module) => ({ default: module.UsersPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })),
);
const VendorApplyPage = lazy(() =>
  import('./pages/apply/VendorApplyPage').then((module) => ({ default: module.VendorApplyPage })),
);
const ProfilePage = lazy(() =>
  import('./pages/profile/ProfilePage').then((module) => ({ default: module.ProfilePage })),
);

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

const LoadingState = () => (
  <div className="min-h-screen flex items-center justify-center text-white/70">
    Spinning up the portal...
  </div>
);

const normalizePath = (path) => {
  if (!path) return '/';
  const trimmed = path.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
};

const heroPages = new Set(['/', '/login', '/apply']);
const heroEmbeddedNavPages = new Set(['/', '/login', '/apply']);

const App = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const normalizedPath = normalizePath(location.pathname);
  const appRoutes = ['/admin', '/vendors', '/orders', '/invoices', '/profile', '/users', '/settings', '/vendor'];
  const isConsoleRoute = appRoutes.some(
    (route) => normalizedPath === route || normalizedPath.startsWith(`${route}/`),
  );
  const isHeroPage = heroPages.has(normalizedPath);
  const hideNavbar = (isAuthenticated && isConsoleRoute) || heroEmbeddedNavPages.has(normalizedPath);

  let paddingClass = 'pt-28 lg:pt-32';
  if (hideNavbar) {
    paddingClass = heroEmbeddedNavPages.has(normalizedPath) ? 'pt-0' : 'pt-6 lg:pt-8';
  } else if (isHeroPage) {
    paddingClass = 'pt-0';
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-obsidian-900 text-white">
      <GalaxyBackground />
      <div className="absolute inset-0 bg-glow opacity-50 pointer-events-none z-10" />
      <div className="relative z-20">
        {!hideNavbar && <Navbar />}
        <div className={paddingClass}>
          <Suspense fallback={<LoadingState />}>
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <Routes location={location}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/apply" element={<VendorApplyPage />} />

                <Route
                  element={(
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AppLayout />
                    </ProtectedRoute>
                  )}
                >
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/vendors" element={<VendorsPage />} />
                  <Route path="/vendors/:id" element={<VendorProfile />} />
                  <Route path="/users" element={<UsersPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>

                <Route
                  element={(
                    <ProtectedRoute allowedRoles={['VENDOR_USER', 'ADMIN']}>
                      <AppLayout />
                    </ProtectedRoute>
                  )}
                >
                  <Route path="/vendor" element={<VendorDashboard />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/invoices" element={<InvoicesPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>
                </Routes>
              </PageTransition>
            </AnimatePresence>
          </Suspense>
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default App;
