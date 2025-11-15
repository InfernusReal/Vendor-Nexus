export const UsersPage = () => (
  <div className="space-y-4">
    <div>
      <p className="text-xs uppercase tracking-[0.4em] text-white/60">Users</p>
      <h1 className="text-3xl font-display">Access control</h1>
      <p className="text-white/60">Future: manage admin and vendor accounts from this screen.</p>
    </div>
    <div className="glass-panel p-6 text-white/60">
      User management API is not exposed yet; hook this page up once `/users` endpoints land.
    </div>
  </div>
);
