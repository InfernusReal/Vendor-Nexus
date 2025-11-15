import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Navbar } from '../components/navigation/Navbar';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, status, error } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = await login(form);
    const destination = payload?.user?.role === 'ADMIN' ? '/admin' : '/vendor';
    navigate(destination);
  };

  return (
    <section className="relative overflow-hidden min-h-screen text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/60 to-black/80" />
      <div className="relative max-w-6xl mx-auto px-4 py-16">
        <Navbar embedded />
        <div className="flex justify-center mt-10">
          <div className="w-full max-w-md space-y-6 bg-black/60 border border-white/10 rounded-3xl p-8 backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center text-2xl font-semibold">
                V
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.4em] text-white/50">Vendor Nexus</p>
                <p className="text-lg font-display">Portal Login</p>
              </div>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="text-xs uppercase tracking-[0.3em] text-white/60">Email</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-3 focus:outline-none focus:border-white/40"
                  placeholder="admin@demo.com"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.3em] text-white/60">Password</label>
                <input
                  type="password"
                  name="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-3 focus:outline-none focus:border-white/40"
                  placeholder="********"
                />
              </div>
              <label className="flex items-center gap-3 text-sm text-white/70">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={form.rememberMe}
                  onChange={handleChange}
                  className="rounded border-white/30 bg-transparent focus:ring-white/50"
                />
                Remember me for 7 days
              </label>

              {error && <p className="text-sm text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full rounded-2xl bg-white text-black py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-70"
              >
                <Sparkles size={16} />
                {status === 'loading' ? 'Signing in...' : 'Enter control room'}
              </button>
            </form>

            <p className="text-sm text-white/60 text-center">
              Need access? <Link to="/apply" className="text-white">Apply as vendor</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
