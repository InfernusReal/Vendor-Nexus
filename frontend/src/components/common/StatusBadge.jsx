const statusColors = {
  PENDING: 'text-amber-300 border-amber-300/40',
  APPROVED: 'text-green-300 border-green-300/30',
  REJECTED: 'text-red-300 border-red-300/40',
  SUSPENDED: 'text-orange-300 border-orange-300/40',
  NEW: 'text-white/70 border-white/30',
  IN_PROGRESS: 'text-blue-300 border-blue-300/40',
  AWAITING_VENDOR: 'text-purple-300 border-purple-300/40',
  AWAITING_APPROVAL: 'text-amber-300 border-amber-300/40',
  COMPLETED: 'text-green-300 border-green-300/30',
  CANCELLED: 'text-white/50 border-white/20',
  SUBMITTED: 'text-white/70 border-white/20',
  UNDER_REVIEW: 'text-amber-300 border-amber-300/40',
  APPROVED_INVOICE: 'text-green-300 border-green-300/30',
};

export const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs uppercase tracking-[0.3em] ${
      statusColors[status] || 'text-white/60 border-white/20'
    }`}
  >
    {status}
  </span>
);
