export const Footer = () => (
  <footer className="mt-32 border-t border-white/10">
    <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-white/60">
      <p>Â© {new Date().getFullYear()} Vendor Nexus. Designed for Enterprise Ops.</p>
      <div className="flex gap-6">
        <a href="#privacy" className="hover:text-white">Privacy</a>
        <a href="#security" className="hover:text-white">Security</a>
        <a href="#press" className="hover:text-white">Press Kit</a>
      </div>
    </div>
  </footer>
);
