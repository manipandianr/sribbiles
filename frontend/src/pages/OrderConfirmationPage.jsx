import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Truck, PackageCheck, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { formatINR, formatDateTime } from '../utils/formatters';
import { resolveImageUrl } from '../utils/imageUrl';
import DropletLoader from '../components/common/DropletLoader';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null);
  const [loading, setLoading] = useState(!state?.order);

  useEffect(() => {
    if (order) return;
    api
      .get(`/orders/${orderNumber}`)
      .then(({ data }) => setOrder(data.order))
      .finally(() => setLoading(false));
  }, [order, orderNumber]);

  if (loading) return <DropletLoader label="Loading your order confirmation..." />;

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-ink">Order Not Found</h1>
        <Link to="/shop" className="inline-block px-6 py-3 rounded-full bg-sage-500 text-white text-sm">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="bg-warmwhite rounded-3xl border border-beige p-8 sm:p-10 shadow-luxury space-y-8">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-sage-50 border border-sage-200 mx-auto flex items-center justify-center text-sage-600">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="text-xs uppercase tracking-[0.2em] text-gold-600 font-semibold block">
            Thank You From SCRIBBILES
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink">Order Confirmed!</h1>
          <p className="text-sm text-ink-muted">
            Order Number: <strong className="text-ink">{order.orderNumber}</strong> • Placed on{' '}
            {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="rounded-2xl bg-sage-50/70 border border-sage-200 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-sage-600">
          <span className="inline-flex items-center gap-2 font-medium">
            <Truck className="w-5 h-5" />
            Delivery available all over India from Tamil Nadu
          </span>
          <span className="font-semibold">Estimated Delivery: {order.estimatedDelivery}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="rounded-2xl bg-ivory border border-beige p-5 space-y-1.5">
            <h2 className="font-serif text-xl font-semibold text-ink mb-2">Delivery Address</h2>
            <p className="font-semibold text-ink">{order.shippingAddress.fullName}</p>
            <p className="text-ink-muted">{order.shippingAddress.street}</p>
            <p className="text-ink-muted">
              {order.shippingAddress.city}, {order.shippingAddress.district}
            </p>
            <p className="text-ink-muted">
              {order.shippingAddress.state} - {order.shippingAddress.pinCode}
            </p>
            <p className="text-ink-muted pt-1">Mobile: {order.shippingAddress.mobile}</p>
          </div>

          <div className="rounded-2xl bg-ivory border border-beige p-5 space-y-2">
            <h2 className="font-serif text-xl font-semibold text-ink mb-2">Payment & Status</h2>
            <p className="flex justify-between">
              <span className="text-ink-muted">Order Status:</span>
              <span className="font-semibold text-sage-600">{order.orderStatus}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-ink-muted">Payment Method:</span>
              <span className="font-semibold text-ink">{order.paymentMethod}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-ink-muted">Payment Status:</span>
              <span className="font-semibold text-ink">{order.paymentStatus}</span>
            </p>
            <p className="flex justify-between pt-2 border-t border-beige text-base font-bold text-ink">
              <span>Total Amount:</span>
              <span>{formatINR(order.totalAmount)}</span>
            </p>
          </div>
        </div>

        {/* Ordered Items */}
        <div className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-ink">Ordered Pieces</h2>
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 p-3.5 rounded-2xl bg-ivory border border-beige"
            >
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

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            to={`/orders/${order.orderNumber}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium transition"
          >
            <PackageCheck className="w-4 h-4" />
            Track Order
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-beige hover:border-gold-400 text-ink text-sm font-medium transition"
          >
            Continue Shopping
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
