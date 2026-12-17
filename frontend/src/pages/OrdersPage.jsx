import { useEffect, useState } from 'react';
import { ClipboardList, Truck, CheckCircle2, Clock } from 'lucide-react';
import { apiRequest, formatINR } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  packed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  shipped: 'bg-purple-50 text-purple-800 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-red-50 text-red-800 border-red-200',
};

export default function OrdersPage() {
  const { user } = useAuth();
  const [scope, setScope] = useState(user?.role === 'farmer' ? 'farmer' : 'my');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setScope(user?.role === 'farmer' ? 'farmer' : 'my');
  }, [user?.role]);

  async function loadOrders() {
    setLoading(true);
    setError('');
    try {
      const endpoint = scope === 'farmer' ? '/orders/farmer' : '/orders/my';
      const res = await apiRequest(endpoint);
      setOrders(res.orders || []);
    } catch (err) {
      setError(err.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadOrders();
  }, [scope, user]);

  async function updateStatus(orderId, status) {
    setError('');
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      loadOrders();
    } catch (err) {
      setError(err.message || 'Failed to update order status.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14241B]">Order Management &amp; Tracking</h1>
          <p className="text-sm text-[#526358] mt-1">
            Track live fulfillment status from harvest confirmation to delivery.
          </p>
        </div>

        {user?.role === 'farmer' && (
          <div className="inline-flex rounded-lg border border-[#DDE4DE] bg-white p-1">
            <button
              type="button"
              onClick={() => setScope('farmer')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                scope === 'farmer' ? 'bg-[#1B6B42] text-white' : 'text-[#526358]'
              }`}
            >
              Incoming Orders
            </button>
            <button
              type="button"
              onClick={() => setScope('my')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                scope === 'my' ? 'bg-[#1B6B42] text-white' : 'text-[#526358]'
              }`}
            >
              My Purchases
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-[#FDF3F1] border border-[#E5C6BE] text-sm text-[#B84A2D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-white border border-[#DDE4DE] animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#DDE4DE] p-12 text-center">
          <ClipboardList className="w-10 h-10 text-[#9FB0A5] mx-auto mb-3" />
          <p className="font-semibold text-[#14241B]">No orders found</p>
          <p className="text-sm text-[#526358] mt-1">
            Orders placed in the marketplace will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-xl border border-[#DDE4DE] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EDF1EE]">
                <div>
                  <div className="text-xs text-[#526358]">
                    Order #{order._id.slice(-8).toUpperCase()} ·{' '}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-sm font-semibold text-[#14241B] mt-0.5">
                    {scope === 'farmer'
                      ? `Buyer: ${order.buyer?.businessName || order.buyer?.name} (${order.buyerRole})`
                      : `Delivery: ${order.deliveryAddress}`}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-1 rounded-md border text-xs font-bold capitalize ${
                      STATUS_STYLES[order.status] || ''
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-extrabold text-[#14241B] tabular-nums">
                    {formatINR(order.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#FAFBF9] border border-[#EDF1EE] flex items-center justify-between text-sm"
                  >
                    <div>
                      <div className="font-semibold text-[#14241B]">{item.name}</div>
                      <div className="text-xs text-[#526358] tabular-nums">
                        {item.quantity} {item.unit} × {formatINR(item.unitPrice)}
                      </div>
                    </div>
                    <div className="font-bold text-[#14241B] tabular-nums">
                      {formatINR(item.subtotal)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs text-[#526358]">
                  {order.status === 'delivered' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1B6B42]" />
                  ) : order.status === 'shipped' ? (
                    <Truck className="w-4 h-4 text-purple-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-600" />
                  )}
                  <span>
                    {order.statusHistory?.[order.statusHistory.length - 1]?.note ||
                      'Order in progress'}
                  </span>
                </div>

                {scope === 'farmer' && !['delivered', 'cancelled'].includes(order.status) && (
                  <div className="flex flex-wrap gap-1.5">
                    {['confirmed', 'packed', 'shipped', 'delivered'].map((nextStatus) => (
                      <button
                        key={nextStatus}
                        type="button"
                        disabled={order.status === nextStatus}
                        onClick={() => updateStatus(order._id, nextStatus)}
                        className="px-2.5 py-1 rounded border border-[#DDE4DE] hover:border-[#1B6B42] hover:bg-[#E9F3ED] text-xs font-semibold capitalize disabled:opacity-40 cursor-pointer"
                      >
                        Mark {nextStatus}
                      </button>
                    ))}
                  </div>
                )}

                {scope === 'my' && order.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order._id, 'cancelled')}
                    className="px-3 py-1 rounded border border-[#E5C6BE] text-[#B84A2D] hover:bg-[#FDF3F1] text-xs font-semibold cursor-pointer"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
