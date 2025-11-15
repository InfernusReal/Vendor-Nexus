import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { Navbar } from '../../components/navigation/Navbar';

export const VendorApplyPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    companyName: '',
    legalName: '',
    industry: '',
    country: '',
    city: '',
    companySize: '',
  });
  const [status, setStatus] = useState({ submitting: false, message: null, error: null });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ submitting: true, message: null, error: null });
    try {
      await authService.applyVendor({
        name: form.name,
        email: form.email,
        password: form.password,
        company: {
          name: form.companyName,
          legalName: form.legalName,
          industry: form.industry,
          country: form.country,
          city: form.city,
          companySize: form.companySize,
        },
      });
      setStatus({
        submitting: false,
        message: 'Application submitted. We will email you once approved.',
        error: null,
      });
      setForm({
        name: '',
        email: '',
        password: '',
        companyName: '',
        legalName: '',
        industry: '',
        country: '',
        city: '',
        companySize: '',
      });
    } catch (error) {
      setStatus({
        submitting: false,
        message: null,
        error: error.response?.data?.message || 'Unable to submit application',
      });
    }
  };

  return (
    <section className="relative overflow-hidden min-h-screen text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/60 to-black/80" />
      <div className="relative max-w-6xl mx-auto px-4 py-16">
        <Navbar embedded />
        <div className="flex justify-center mt-10">
          <div className="w-full max-w-2xl glass-panel p-8 space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-white/50">Apply as vendor</p>
              <h1 className="text-3xl font-display">Join Vendor Nexus</h1>
              <p className="text-white/60 text-sm">
                Tell us about your company. An admin will review and approve the account.
              </p>
            </div>

            <form className="grid md:grid-cols-2 gap-4" onSubmit={handleSubmit}>
              <div className="md:col-span-2">
                <p className="text-sm text-white/70 mb-2">Primary contact</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Your name"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="Email"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    placeholder="Password"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <p className="text-sm text-white/70 mb-2">Company details</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    name="companyName"
                    value={form.companyName}
                    onChange={handleChange}
                    required
                    placeholder="Company name"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                  <input
                    name="legalName"
                    value={form.legalName}
                    onChange={handleChange}
                    placeholder="Legal name"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                  <input
                    name="industry"
                    value={form.industry}
                    onChange={handleChange}
                    placeholder="Industry"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                  <input
                    name="companySize"
                    value={form.companySize}
                    onChange={handleChange}
                    placeholder="Company size"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    placeholder="Country"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="City"
                    className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2"
                  />
                </div>
              </div>

              {status.error && (
                <p className="md:col-span-2 text-sm text-red-400">{status.error}</p>
              )}
              {status.message && (
                <p className="md:col-span-2 text-sm text-green-300">{status.message}</p>
              )}

              <button
                type="submit"
                disabled={status.submitting}
                className="md:col-span-2 rounded-2xl bg-white text-black py-3 font-semibold disabled:opacity-70"
              >
                {status.submitting ? 'Submitting...' : 'Submit application'}
              </button>
            </form>

            <p className="text-sm text-white/60 text-center">
              Already approved? <Link to="/login" className="text-white">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
