import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Check, XCircle, Truck } from 'lucide-react';
import api from '../api/client';
import { formatINR, formatDateTime } from '../utils/formatters';
import { resolveImageUrl } from '../utils/imageUrl';
import DropletLoader from '../components/common/DropletLoader';

const TRACK_STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function OrderDetailPage() {
  const { idOrNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/${idOrNumber}`)
      .then(({ data }) => setOrder(data.order))
      .finally(() => setLoading(false));
  }, [idOrNumber]);

  if (loading) return <DropletLoader label="Loading order tracking..." />;

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-ink">Order Not Found</h1>
        <Link to="/account?tab=orders" className="text-sage-600 underline mt-3 inline-block">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentIdx = TRACK_STEPS.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'Cancelled';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/account?tab=orders" className="text-xs text-sage-600 hover:underline">
            ← Back to My Orders
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-ink-muted">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <span className="px-4 py-1.5 rounded-full bg-sage-50 border border-sage-200 text-sage-600 text-sm font-semibold">
          {order.orderStatus}
        </span>
      </div>

      {/* Live Tracking Stepper */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d">
        <h2 className="font-serif text-2xl font-bold text-ink mb-6 flex items-center gap-2">
          <Truck className="w-5 h-5 text-gold-500" />
          Order Tracking
        </h2>

        {isCancelled ? (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            <XCircle className="w-5 h-5" />
            <span>This order has been cancelled.</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
            {TRACK_STEPS.map((st, idx) => {
              const completed = idx <= currentIdx;
              return (
                <div key={st} className="flex flex-col items-center text-center gap-2">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition ${
                      completed
                        ? 'bg-sage-500 border-sage-500 text-white'
                        : 'bg-ivory border-beige text-ink-soft'
                    }`}
                  >
                    {completed ? <Check className="w-4 h-4" /> : <span className="text-xs">{idx + 1}</span>}
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      completed ? 'text-ink font-semibold' : 'text-ink-soft'
                    }`}
                  >
                    {st}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Items & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d space-y-4">
          <h2 className="font-serif text-2xl font-bold text-ink">Items Ordered</h2>
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 pb-3 border-b border-beige/60 last:border-0">
              <img
                src={resolveImageUrl(item.image)}
                alt={item.name}
                className="w-16 h-16 rounded-xl object-cover border border-beige"
              />
              <div className="flex-1">
                <p className="font-serif text-lg font-semibold text-ink">{item.name}</p>
                <p className="text-xs text-ink-muted">
                  Qty: {item.quantity} {item.variantLabel ? `• ${item.variantLabel}` : ''}
                </p>
              </div>
              <p className="font-semibold text-ink">{formatINR(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d space-y-4 text-sm">
          <h2 className="font-serif text-2xl font-bold text-ink">Summary & Address</h2>
          <div className="space-y-1 text-ink-muted">
            <p className="font-semibold text-ink">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.street}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.district}, {order.shippingAddress.state} -{' '}
              {order.shippingAddress.pinCode}
            </p>
            <p>Mobile: {order.shippingAddress.mobile}</p>
          </div>

          <div className="border-t border-beige pt-3 space-y-1.5">
            <p className="flex justify-between">
              <span className="text-ink-muted">Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-ink-muted">Delivery</span>
              <span>{order.shippingCharge === 0 ? 'FREE' : formatINR(order.shippingCharge)}</span>
            </p>
            {order.discountAmount > 0 && (
              <p className="flex justify-between text-sage-600">
                <span>Discount</span>
                <span>-{formatINR(order.discountAmount)}</span>
              </p>
            )}
            <p className="flex justify-between font-bold text-base text-ink pt-2 border-t border-beige">
              <span>Total</span>
              <span>{formatINR(order.totalAmount)}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
