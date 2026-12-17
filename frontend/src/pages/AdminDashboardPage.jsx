import { useEffect, useState } from 'react';
import { Users, Package, ShoppingCart, MapPin, MessageSquareWarning, TrendingUp } from 'lucide-react';
import { apiRequest, formatINR, ROLE_LABELS } from '../lib/api.js';

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [error, setError] = useState('');

  async function loadDashboard() {
    setError('');
    try {
      const [statsRes, usersRes, prodRes, ordRes, compRes] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/users'),
        apiRequest('/products'),
        apiRequest('/orders'),
        apiRequest('/complaints'),
      ]);
      setStats(statsRes);
      setUsers(usersRes.users || []);
      setProducts(prodRes.products || []);
      setOrders(ordRes.orders || []);
      setComplaints(compRes.complaints || []);
    } catch (err) {
      setError(err.message || 'Unable to load admin dashboard.');
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function toggleUserActive(u) {
    setError('');
    try {
      await apiRequest(`/admin/users/${u._id}`, {
        method: 'PATCH',
        body: { isActive: !u.isActive },
      });
      loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to update user status.');
    }
  }

  async function resolveComplaint(id, status) {
    setError('');
    try {
      await apiRequest(`/complaints/${id}`, {
        method: 'PATCH',
        body: { status, adminResponse: replyText[id] || 'Reviewed by platform administrator.' },
      });
      loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to update complaint.');
    }
  }

  const kpis = stats?.kpis || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14241B]">Administrator Dashboard</h1>
          <p className="text-sm text-[#526358] mt-1">
            Platform-wide analytics powered by MongoDB Aggregation Framework, user governance, and complaint resolution.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      {error && (
        <div className="p-3.5 rounded-lg bg-[#FDF3F1] border border-[#E5C6BE] text-sm text-[#B84A2D]">
          {error}
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'Total Revenue', val: formatINR(kpis.totalRevenue), icon: TrendingUp },
          { label: 'Users', val: kpis.totalUsers ?? '—', icon: Users },
          { label: 'Products', val: kpis.totalProducts ?? '—', icon: Package },
          { label: 'Orders', val: kpis.totalOrders ?? '—', icon: ShoppingCart },
          { label: 'Land Acreage', val: `${kpis.totalAcreage ?? 0} ac`, icon: MapPin },
          { label: 'Open Complaints', val: kpis.openComplaints ?? 0, icon: MessageSquareWarning },
        ].map(({ label, val, icon: Icon }) => (
          <div key={label} className="bg-white rounded-xl border border-[#DDE4DE] p-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#526358]">
              {label}
              <Icon className="w-4 h-4 text-[#1B6B42]" />
            </div>
            <div className="text-xl font-extrabold text-[#14241B] mt-1.5 tabular-nums">{val}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-xl border border-[#DDE4DE]">
        {[
          { id: 'overview', label: 'Analytics Overview' },
          { id: 'users', label: `Users (${users.length})` },
          { id: 'products', label: `Products (${products.length})` },
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'complaints', label: `Complaints (${complaints.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              tab === t.id ? 'bg-[#1B6B42] text-white' : 'text-[#526358] hover:bg-[#F4F6F4]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#DDE4DE] p-5">
            <h2 className="font-bold text-base text-[#14241B] mb-4">Users by Stakeholder Role</h2>
            <div className="space-y-3">
              {stats.usersByRole.map((r) => (
                <div key={r._id} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{ROLE_LABELS[r._id] || r._id}</span>
                    <span className="tabular-nums">{r.count}</span>
                  </div>
                  <div className="h-2 rounded bg-[#F4F6F4] overflow-hidden">
                    <div
                      className="h-full bg-[#1B6B42]"
                      style={{
                        width: `${Math.min(100, (r.count / (kpis.totalUsers || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#DDE4DE] p-5">
            <h2 className="font-bold text-base text-[#14241B] mb-4">
              Marketplace Stock &amp; Deals by Category
            </h2>
            <div className="space-y-2.5 text-sm">
              {stats.productsByCategory.map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAFBF9] border border-[#EDF1EE]"
                >
                  <div>
                    <div className="font-semibold text-[#14241B]">{c._id}</div>
                    <div className="text-xs text-[#526358]">{c.activeDeals} active deals</div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-bold text-[#14241B]">{c.count} listings</div>
                    <div className="text-xs text-[#526358]">{c.totalStock} units</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-xl border border-[#DDE4DE] p-5 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#526358] border-b border-[#DDE4DE]">
              <tr>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Location</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1EE]">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-2.5 pr-4 font-semibold">{u.businessName || u.name}</td>
                  <td className="py-2.5 pr-4 text-[#526358]">{u.email}</td>
                  <td className="py-2.5 pr-4">{ROLE_LABELS[u.role] || u.role}</td>
                  <td className="py-2.5 pr-4 text-[#526358]">{u.location || '—'}</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        u.isActive ? 'bg-[#E9F3ED] text-[#1B6B42]' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u)}
                        className="px-2.5 py-1 rounded border border-[#DDE4DE] hover:bg-[#F4F6F4] text-xs font-semibold cursor-pointer"
                      >
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'products' && (
        <div className="bg-white rounded-xl border border-[#DDE4DE] p-5 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#526358] border-b border-[#DDE4DE]">
              <tr>
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">Farmer</th>
                <th className="py-2 pr-4">Price</th>
                <th className="py-2 pr-4">Stock</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1EE]">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="py-2.5 pr-4 font-semibold">{p.name}</td>
                  <td className="py-2.5 pr-4 text-[#526358]">{p.farmer?.name}</td>
                  <td className="py-2.5 pr-4 tabular-nums">
                    {formatINR(p.effectivePrice ?? p.price)} / {p.unit}
                  </td>
                  <td className="py-2.5 pr-4 tabular-nums">{p.quantity}</td>
                  <td className="py-2.5">{p.isAvailable ? 'Available' : 'Paused'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white rounded-xl border border-[#DDE4DE] p-5 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#526358] border-b border-[#DDE4DE]">
              <tr>
                <th className="py-2 pr-4">Order ID</th>
                <th className="py-2 pr-4">Buyer</th>
                <th className="py-2 pr-4">Items</th>
                <th className="py-2 pr-4">Total</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1EE]">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="py-2.5 pr-4 font-mono text-xs">{o._id.slice(-8).toUpperCase()}</td>
                  <td className="py-2.5 pr-4">
                    {o.buyer?.businessName || o.buyer?.name} ({o.buyerRole})
                  </td>
                  <td className="py-2.5 pr-4">{o.items.length}</td>
                  <td className="py-2.5 pr-4 tabular-nums font-semibold">
                    {formatINR(o.totalAmount)}
                  </td>
                  <td className="py-2.5 capitalize">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div key={c._id} className="bg-white rounded-xl border border-[#DDE4DE] p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-[#1B6B42] uppercase">
                    {c.category} · Priority: {c.priority}
                  </div>
                  <h3 className="font-bold text-base text-[#14241B]">{c.subject}</h3>
                  <p className="text-xs text-[#526358]">
                    Submitted by {c.submittedBy?.name} ({c.submittedBy?.role})
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded text-xs font-bold capitalize bg-[#F4F6F4] border border-[#DDE4DE]">
                  {c.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-sm text-[#425449]">{c.description}</p>
              {c.adminResponse && (
                <div className="p-3 rounded-lg bg-[#E9F3ED] text-xs text-[#1B6B42]">
                  <strong>Admin Response:</strong> {c.adminResponse}
                </div>
              )}
              {c.status !== 'resolved' && (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={replyText[c._id] || ''}
                    onChange={(e) => setReplyText({ ...replyText, [c._id]: e.target.value })}
                    placeholder="Write resolution note..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[#DDE4DE] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => resolveComplaint(c._id, 'resolved')}
                    className="px-4 py-1.5 rounded-lg bg-[#1B6B42] text-white text-xs font-semibold cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
