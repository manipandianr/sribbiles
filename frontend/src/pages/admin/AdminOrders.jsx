import { useState, useEffect, useCallback } from 'react';
import { Search, Eye, X } from 'lucide-react';
import api from '../../api/client';
import { formatINR, formatDateTime } from '../../utils/formatters';
import { resolveImageUrl } from '../../utils/imageUrl';
import { useToast } from '../../components/common/ToastProvider';
import DropletLoader from '../../components/common/DropletLoader';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function AdminOrders() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders', {
        params: { search, status: statusFilter, startDate, endDate },
      });
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, startDate, endDate]);

  useEffect(() => {
    const t = setTimeout(loadOrders, 200);
    return () => clearTimeout(t);
  }, [loadOrders]);

  const updateOrderStatus = async (orderId, orderStatus, paymentStatus) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { orderStatus, paymentStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(data.order);
      addToast('Order status updated.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Order Management</h1>
        <p className="text-sm text-ink-muted">
          Search orders, filter by date or status, inspect customer details, and update fulfillment.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-warmwhite rounded-2xl border border-beige p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order #, name, phone, email..."
            className="w-full pl-10 pr-3 py-2 rounded-xl bg-ivory border border-beige text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
        />
      </div>

      {loading ? (
        <DropletLoader />
      ) : (
        <div className="bg-warmwhite rounded-3xl border border-beige shadow-card3d overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-cream text-xs uppercase text-ink-muted border-b border-beige">
              <tr>
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Order Status</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/60">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-ink-muted">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord._id}>
                    <td className="py-3 px-4 font-semibold text-ink">{ord.orderNumber}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-ink">{ord.shippingAddress?.fullName}</p>
                      <p className="text-xs text-ink-soft">{ord.shippingAddress?.mobile}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-ink-muted">{formatDateTime(ord.createdAt)}</td>
                    <td className="py-3 px-4 text-xs">
                      <span className="font-medium">{ord.paymentMethod}</span>
                      <span className="block text-ink-soft">{ord.paymentStatus}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-ink">{formatINR(ord.totalAmount)}</td>
                    <td className="py-3 px-4">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) => updateOrderStatus(ord._id, e.target.value, ord.paymentStatus)}
                        className="px-2.5 py-1.5 rounded-lg bg-ivory border border-beige text-xs font-medium"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-beige hover:border-gold-400 text-xs font-medium"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-warmwhite rounded-3xl border border-beige shadow-luxury max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-beige pb-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-ink">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-ink-muted">{formatDateTime(selectedOrder.createdAt)}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-full hover:bg-cream"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-2xl bg-ivory border border-beige space-y-1">
                <p className="text-xs uppercase font-semibold text-sage-600">Customer & Shipping</p>
                <p className="font-semibold text-ink">{selectedOrder.shippingAddress.fullName}</p>
                <p className="text-ink-muted">{selectedOrder.shippingAddress.mobile}</p>
                <p className="text-ink-muted">{selectedOrder.shippingAddress.email}</p>
                <p className="text-ink-muted pt-1">{selectedOrder.shippingAddress.street}</p>
                <p className="text-ink-muted">
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.district},{' '}
                  {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pinCode}
                </p>
                {selectedOrder.orderNotes && (
                  <p className="text-xs text-gold-600 pt-1">Note: {selectedOrder.orderNotes}</p>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-ivory border border-beige space-y-2.5">
                <p className="text-xs uppercase font-semibold text-sage-600">Fulfillment Controls</p>
                <div>
                  <label className="text-xs text-ink-muted block mb-1">Order Status</label>
                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(e) =>
                      updateOrderStatus(selectedOrder._id, e.target.value, selectedOrder.paymentStatus)
                    }
                    className="w-full px-3 py-2 rounded-xl bg-warmwhite border border-beige text-sm"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-ink-muted block mb-1">Payment Status</label>
                  <select
                    value={selectedOrder.paymentStatus}
                    onChange={(e) =>
                      updateOrderStatus(selectedOrder._id, selectedOrder.orderStatus, e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl bg-warmwhite border border-beige text-sm"
                  >
                    {['Pending', 'Paid', 'Failed', 'Refunded'].map((ps) => (
                      <option key={ps} value={ps}>
                        {ps}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase font-semibold text-ink-muted">Ordered Products</p>
              {selectedOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 rounded-xl bg-ivory border border-beige text-sm"
                >
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover border border-beige"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-ink-muted">
                      SKU: {item.sku} • Qty: {item.quantity}{' '}
                      {item.variantLabel ? `• ${item.variantLabel}` : ''}
                    </p>
                  </div>
                  <p className="font-semibold">{formatINR(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-beige pt-3 text-sm space-y-1">
              <p className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span>{formatINR(selectedOrder.subtotal)}</span>
              </p>
              <p className="flex justify-between text-ink-muted">
                <span>Delivery</span>
                <span>{formatINR(selectedOrder.shippingCharge)}</span>
              </p>
              {selectedOrder.discountAmount > 0 && (
                <p className="flex justify-between text-sage-600">
                  <span>Discount ({selectedOrder.couponCode})</span>
                  <span>-{formatINR(selectedOrder.discountAmount)}</span>
                </p>
              )}
              <p className="flex justify-between font-bold text-base text-ink pt-1">
                <span>Total</span>
                <span>{formatINR(selectedOrder.totalAmount)}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
