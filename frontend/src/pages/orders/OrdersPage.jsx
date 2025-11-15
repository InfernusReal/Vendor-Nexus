import { useEffect, useState } from 'react';
import { orderService } from '../../services/orderService';
import { vendorService } from '../../services/vendorService';
import { SlideOver } from '../../components/common/SlideOver';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../contexts/AuthContext';

const statusOptions = ['NEW', 'IN_PROGRESS', 'AWAITING_VENDOR', 'AWAITING_APPROVAL', 'COMPLETED', 'CANCELLED'];

export const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [vendorOptions, setVendorOptions] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [createForm, setCreateForm] = useState({
    vendorId: '',
    title: '',
    amount: '',
    currency: 'USD',
    dueDate: '',
    referenceCode: '',
    description: '',
  });
  const [vendorActionLoading, setVendorActionLoading] = useState(false);
  const [vendorActionError, setVendorActionError] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await orderService.list(filters);
      setOrders(response.items ?? []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [filters]);

  useEffect(() => {
    const loadVendors = async () => {
      if (user?.role !== 'ADMIN') return;
      try {
        const response = await vendorService.list({ status: 'APPROVED', pageSize: 100 });
        setVendorOptions(response.items ?? []);
      } catch (error) {
        console.error(error);
      }
    };
    loadVendors();
  }, [user?.role]);

  const openDetail = async (orderId) => {
    try {
      const detail = await orderService.details(orderId);
      setSelectedOrder(detail);
      setDrawerOpen(true);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!selectedOrder) return;
    await orderService.updateStatus(selectedOrder.id, { status: newStatus });
    await fetchOrders();
    const updated = await orderService.details(selectedOrder.id);
    setSelectedOrder(updated);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/60">Orders</p>
          <h1 className="text-3xl font-display">Workflow</h1>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="search"
            placeholder="Search..."
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
            className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
          />
          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))}
            className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
          >
            <option value="">All statuses</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {user?.role === 'ADMIN' && (
            <button
              type="button"
              onClick={() => {
                setCreateError(null);
                setCreateForm({
                  vendorId: '',
                  title: '',
                  amount: '',
                  currency: 'USD',
                  dueDate: '',
                  referenceCode: '',
                  description: '',
                });
                setCreateOpen(true);
              }}
              className="rounded-2xl bg-white text-black px-5 py-2 text-sm font-semibold shadow-glow"
            >
              Create order
            </button>
          )}
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="hidden md:grid grid-cols-[1.5fr_1fr_1fr_1fr_1fr] px-6 py-3 text-xs uppercase tracking-[0.3em] text-white/40 border-b border-white/5">
          <span>Reference</span>
          <span>Vendor</span>
          <span>Amount</span>
          <span>Status</span>
          <span>Due date</span>
        </div>
        <div className="divide-y divide-white/5">
          {loading && <p className="px-6 py-6 text-white/60">Loading...</p>}
          {!loading && orders.length === 0 && <p className="px-6 py-6 text-white/60">No orders found.</p>}
          {orders.map((order) => (
            <button
              type="button"
              key={order.id}
              onClick={() => openDetail(order.id)}
              className="w-full text-left px-6 py-4 hover:bg-white/5 transition grid md:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-4 text-sm"
            >
              <div>
                <p className="font-semibold">{order.referenceCode}</p>
                <p className="text-white/60 text-xs">{order.title}</p>
              </div>
              <p className="text-white/70">{order.vendor?.name || '--'}</p>
              <p className="text-white/70">${Number(order.amount).toLocaleString()}</p>
              <span className="text-xs uppercase tracking-[0.3em] text-white/60">{order.status}</span>
              <p className="text-white/60 text-xs">
                {order.dueDate ? new Date(order.dueDate).toLocaleDateString() : '--'}
              </p>
            </button>
          ))}
        </div>
      </div>

      <SlideOver title="Order detail" open={drawerOpen} onClose={() => setDrawerOpen(false)} width="500px">
        {selectedOrder ? (
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-white/60">Reference</p>
              <p className="text-2xl font-display">{selectedOrder.referenceCode}</p>
              <p className="text-white/60 text-sm">{selectedOrder.title}</p>
            </div>

            <div className="flex items-center justify-between">
              <StatusBadge status={selectedOrder.status} />
              <p className="text-white/60 text-sm">
                Due {selectedOrder.dueDate ? new Date(selectedOrder.dueDate).toLocaleDateString() : '--'}
              </p>
            </div>

            <div className="space-y-2 text-sm text-white/70">
              <p><span className="text-white/40">Vendor:</span> {selectedOrder.vendor?.name || '--'}</p>
              <p><span className="text-white/40">Amount:</span> ${Number(selectedOrder.amount).toLocaleString()}</p>
              <p><span className="text-white/40">Description:</span> {selectedOrder.description || '--'}</p>
            </div>

            {user?.role === 'ADMIN' && (
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">Update status</p>
                <select
                  value={selectedOrder.status}
                  onChange={(event) => handleStatusChange(event.target.value)}
                  className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm"
                >
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {user?.role === 'VENDOR_USER' && (
              <div className="space-y-3">
                {vendorActionError && <p className="text-sm text-red-400">{vendorActionError}</p>}
                {selectedOrder.status === 'AWAITING_VENDOR' && (
                  <button
                    type="button"
                    disabled={vendorActionLoading}
                    onClick={async () => {
                      if (!selectedOrder) return;
                      setVendorActionLoading(true);
                      setVendorActionError(null);
                      try {
                        await orderService.vendorConfirm(selectedOrder.id);
                        await fetchOrders();
                        const refreshed = await orderService.details(selectedOrder.id);
                        setSelectedOrder(refreshed);
                      } catch (error) {
                        setVendorActionError(error.response?.data?.message || 'Unable to confirm order');
                      } finally {
                        setVendorActionLoading(false);
                      }
                    }}
                    className="w-full rounded-2xl bg-white text-black py-3 font-semibold disabled:opacity-60"
                  >
                    {vendorActionLoading ? 'Confirming...' : 'Confirm order'}
                  </button>
                )}
                {selectedOrder.status === 'IN_PROGRESS' && (
                  <button
                    type="button"
                    disabled={vendorActionLoading}
                    onClick={async () => {
                      if (!selectedOrder) return;
                      setVendorActionLoading(true);
                      setVendorActionError(null);
                      try {
                        await orderService.vendorComplete(selectedOrder.id);
                        await fetchOrders();
                        const refreshed = await orderService.details(selectedOrder.id);
                        setSelectedOrder(refreshed);
                      } catch (error) {
                        setVendorActionError(error.response?.data?.message || 'Unable to mark complete');
                      } finally {
                        setVendorActionLoading(false);
                      }
                    }}
                    className="w-full rounded-2xl bg-white text-black py-3 font-semibold disabled:opacity-60"
                  >
                    {vendorActionLoading ? 'Submitting...' : 'Mark work complete'}
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="text-white/60 text-sm">Loading order...</p>
        )}
      </SlideOver>

      {user?.role === 'ADMIN' && (
        <SlideOver
          title="Create order"
          open={createOpen}
          onClose={() => {
            if (!creating) setCreateOpen(false);
          }}
          width="480px"
        >
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              setCreating(true);
              setCreateError(null);
              try {
                await orderService.create({
                  vendorId: createForm.vendorId,
                  title: createForm.title,
                  description: createForm.description || undefined,
                  referenceCode: createForm.referenceCode || undefined,
                  amount: Number(createForm.amount),
                  currency: createForm.currency || 'USD',
                  dueDate: createForm.dueDate ? new Date(createForm.dueDate).toISOString() : undefined,
                });
                setCreateOpen(false);
                await fetchOrders();
              } catch (error) {
                console.error(error);
                setCreateError(error.response?.data?.message || 'Unable to create order');
              } finally {
                setCreating(false);
              }
            }}
          >
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.3em] text-white/60">Vendor</label>
              <select
                required
                value={createForm.vendorId}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, vendorId: event.target.value }))}
                className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
              >
                <option value="">Select vendor</option>
                {vendorOptions.map((vendor) => (
                  <option key={vendor.id} value={vendor.id}>
                    {vendor.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.3em] text-white/60">Title</label>
              <input
                required
                value={createForm.title}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, title: event.target.value }))}
                className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
                placeholder="Q2 Logistics Ramp"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.3em] text-white/60">Description</label>
              <textarea
                value={createForm.description}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, description: event.target.value }))}
                rows={3}
                className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
                placeholder="Scope, deliverables, SLAs..."
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-[0.3em] text-white/60">Amount</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={createForm.amount}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, amount: event.target.value }))}
                  className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
                  placeholder="50000"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-[0.3em] text-white/60">Currency</label>
                <input
                  value={createForm.currency}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, currency: event.target.value.toUpperCase() }))}
                  className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
                  placeholder="USD"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-[0.3em] text-white/60">Due date</label>
                <input
                  type="date"
                  value={createForm.dueDate}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, dueDate: event.target.value }))}
                  className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-[0.3em] text-white/60">Reference</label>
                <input
                  value={createForm.referenceCode}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, referenceCode: event.target.value }))}
                  className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2 text-sm focus:outline-none focus:border-white/40"
                  placeholder="PO-2024-001"
                />
              </div>
            </div>

            {createError && <p className="text-sm text-red-400">{createError}</p>}

            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-2xl bg-white text-black py-3 font-semibold disabled:opacity-60"
            >
              {creating ? 'Creating...' : 'Create order'}
            </button>
          </form>
        </SlideOver>
      )}
    </div>
  );
};
