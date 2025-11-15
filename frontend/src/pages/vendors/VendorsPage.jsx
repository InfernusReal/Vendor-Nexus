import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { vendorService } from '../../services/vendorService';

const statusOptions = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

export const VendorsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({ items: [], pagination: {} });
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';

  useEffect(() => {
    const fetchVendors = async () => {
      setLoading(true);
      try {
        const response = await vendorService.list({
          search,
          status,
        });
        setData(response);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, [search, status]);

  const handleFilterChange = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/60">Vendors</p>
          <h1 className="text-3xl font-display">Directory</h1>
        </div>
        <div className="flex gap-3">
          <input
            type="search"
            placeholder="Search vendors..."
            value={search}
            onChange={(event) => handleFilterChange('search', event.target.value)}
            className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
          />
          <select
            value={status}
            onChange={(event) => handleFilterChange('status', event.target.value)}
            className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
          >
            <option value="">All statuses</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr] px-6 py-3 text-xs uppercase tracking-[0.3em] text-white/40 border-b border-white/5">
          <span>Name</span>
          <span>Industry</span>
          <span>Country</span>
          <span>Status</span>
          <span>Last activity</span>
        </div>
        <div className="divide-y divide-white/5">
          {loading && <p className="px-6 py-6 text-white/60">Loading vendors...</p>}
          {!loading && data.items?.length === 0 && (
            <p className="px-6 py-6 text-white/60">No vendors match the filter.</p>
          )}
          {data.items?.map((vendor) => (
            <Link
              key={vendor.id}
              to={`/vendors/${vendor.id}`}
              className="block px-6 py-4 hover:bg-white/5 transition"
            >
              <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 text-sm">
                <div>
                  <p className="font-semibold">{vendor.name}</p>
                  <p className="text-white/60 text-xs">{vendor.email}</p>
                </div>
                <p className="text-white/70">{vendor.industry || 'â€”'}</p>
                <p className="text-white/70">
                  {vendor.city ? `${vendor.city}, ` : ''}
                  {vendor.country || 'â€”'}
                </p>
                <span className="text-xs uppercase tracking-[0.3em] text-white/60">{vendor.status}</span>
                <p className="text-white/60 text-xs">{vendor.lastActivity ? new Date(vendor.lastActivity).toLocaleDateString() : 'â€”'}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
