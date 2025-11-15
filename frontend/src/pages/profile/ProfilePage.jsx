import { useEffect, useState } from 'react';
import { userService } from '../../services/userService';

export const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', password: '' });
  const [status, setStatus] = useState({ saving: false, message: null, error: null });

  const loadProfile = async () => {
    try {
      const data = await userService.getProfile();
      setProfile(data);
      setForm({ name: data?.name || '', password: '' });
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ saving: true, message: null, error: null });
    try {
      await userService.updateProfile({
        name: form.name,
        password: form.password || undefined,
      });
      setStatus({ saving: false, message: 'Profile updated', error: null });
      setForm((prev) => ({ ...prev, password: '' }));
      loadProfile();
    } catch (error) {
      setStatus({
        saving: false,
        message: null,
        error: error.response?.data?.message || 'Unable to update profile',
      });
    }
  };

  if (!profile) {
    return <p className="text-white/60">Loading profile...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.4em] text-white/60">Profile</p>
        <h1 className="text-3xl font-display">Account settings</h1>
        <p className="text-white/60 text-sm">Manage your display name and password.</p>
      </div>

      <form className="glass-panel p-6 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="text-xs uppercase tracking-[0.3em] text-white/50">Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="mt-2 w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.3em] text-white/50">Email</label>
          <input
            value={profile.email}
            disabled
            className="mt-2 w-full rounded-2xl bg-black/30 border border-white/5 px-4 py-2 text-sm text-white/60"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.3em] text-white/50">New password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Leave blank to keep current"
            className="mt-2 w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm"
          />
        </div>

        {status.error && <p className="text-sm text-red-400">{status.error}</p>}
        {status.message && <p className="text-sm text-green-300">{status.message}</p>}

        <button
          type="submit"
          disabled={status.saving}
          className="rounded-2xl bg-white text-black px-6 py-2 text-sm font-semibold disabled:opacity-70"
        >
          {status.saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
};
