import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { vendorService } from '../../services/vendorService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../contexts/AuthContext';

const statusOptions = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

export const VendorProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusNote, setStatusNote] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);

  const fetchVendor = async () => {
    setLoading(true);
    try {
      const response = await vendorService.details(id);
      setVendor(response);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendor();
  }, [id]);

  const overview = useMemo(() => {
    if (!vendor) return [];
    return [
      { label: 'Legal name', value: vendor.legalName || '--' },
      { label: 'Industry', value: vendor.industry || '--' },
      { label: 'Company size', value: vendor.companySize || '--' },
      { label: 'Tax ID', value: vendor.taxId || '--' },
      { label: 'Email', value: vendor.email || '--' },
      { label: 'Phone', value: vendor.phone || '--' },
      { label: 'Created', value: vendor.createdAt ? new Date(vendor.createdAt).toLocaleDateString() : '--' },
      { label: 'Last activity', value: vendor.lastActivity ? new Date(vendor.lastActivity).toLocaleDateString() : '--' },
    ];
  }, [vendor]);

  const stats = useMemo(() => (vendor?._count
    ? [
        { label: 'Orders', value: vendor._count.orders },
        { label: 'Invoices', value: vendor._count.invoices },
      ]
    : []), [vendor]);

  const handleStatusChange = async (newStatus) => {
    setStatusUpdating(true);
    try {
      const updated = await vendorService.updateStatus(id, { status: newStatus, note: statusNote });
      setVendor(updated);
      setStatusNote('');
    } catch (error) {
      console.error(error);
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return <p className="text-white/60">Loading vendor...</p>;
  }

  if (!vendor) {
    return <p className="text-white/60">Vendor not found.</p>;
  }

  return (
    <div className="space-y-8">
      <div className="glass-panel p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/60">Vendor profile</p>
          <h1 className="text-3xl font-display">{vendor.name}</h1>
          <p className="text-white/60 text-sm">
            {vendor.city ? `${vendor.city}, ` : ''}
            {vendor.country || '--'}
          </p>
        </div>
        <div className="flex flex-col gap-3 items-start lg:items-end w-full lg:w-auto">
          <StatusBadge status={vendor.status} />
          {user?.role === 'ADMIN' && (
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <select
                className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm"
                value={vendor.status}
                onChange={(event) => handleStatusChange(event.target.value)}
                disabled={statusUpdating}
              >
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <textarea
                value={statusNote}
                onChange={(event) => setStatusNote(event.target.value)}
                placeholder="Internal note"
                className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm min-h-[60px]"
              />
            </div>
          )}
        </div>
      </div>

      {stats.length > 0 && (
        <div className="grid lg:grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="glass-panel p-5">
              <p className="text-xs uppercase tracking-[0.4em] text-white/60">{stat.label}</p>
              <p className="text-3xl font-display mt-2">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.4em] text-white/60 mb-4">Overview</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {overview.map((item) => (
              <div key={item.label}>
                <p className="text-white/50 text-xs uppercase tracking-[0.3em]">{item.label}</p>
                <p className="text-white/90 text-sm mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.4em] text-white/60 mb-4">Tags</p>
          <div className="flex flex-wrap gap-3">
            {vendor.tags?.length
              ? vendor.tags.map((tag) => (
                  <span key={tag.id} className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/70">
                    {tag.tag}
                  </span>
                ))
              : <p className="text-white/50 text-sm">No tags yet.</p>}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.4em] text-white/60 mb-4">Contacts</p>
          <div className="space-y-3">
            {vendor.users?.length
              ? vendor.users.map((contact) => (
                  <div key={contact.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{contact.name}</p>
                      <p className="text-white/60 text-xs">{contact.email}</p>
                    </div>
                    <span className="text-xs uppercase tracking-[0.3em] text-white/50">{contact.role}</span>
                  </div>
                ))
              : <p className="text-white/50 text-sm">No contacts.</p>}
          </div>
        </div>

        <div className="glass-panel p-6">
          <p className="text-xs uppercase tracking-[0.4em] text-white/60 mb-4">Internal notes</p>
          <div className="space-y-3">
            {vendor.notes?.length
              ? vendor.notes.map((note) => (
                  <div key={note.id} className="border border-white/10 rounded-2xl p-4">
                    <p className="text-white/80 text-sm">{note.note}</p>
                    <p className="text-white/40 text-xs mt-2">
                      {note.author?.name} · {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))
              : <p className="text-white/50 text-sm">No notes captured yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
