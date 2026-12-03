import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Banknote, Truck, ShieldCheck, MapPin } from 'lucide-react';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { formatINR } from '../utils/formatters';
import { resolveImageUrl } from '../utils/imageUrl';
import { useToast } from '../components/common/ToastProvider';

const INDIAN_STATES = [
  'Tamil Nadu',
  'Andhra Pradesh',
  'Karnataka',
  'Kerala',
  'Telangana',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'Rajasthan',
  'West Bengal',
  'Uttar Pradesh',
  'Madhya Pradesh',
  'Punjab',
  'Haryana',
  'Bihar',
  'Odisha',
  'Assam',
  'Goa',
  'Puducherry',
  'Other State / UT',
];

export default function CheckoutPage() {
  const {
    items,
    subtotal,
    shippingCharge,
    discountAmount,
    totalAmount,
    coupon,
    clearCart,
    getItemUnitPrice,
  } = useCart();
  const { user } = useAuth();
  const { settings, razorpayConfig } = useSettings();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const paymentCfg = settings?.payment || { razorpayEnabled: true, codEnabled: true, codCharge: 0 };
  const shippingCfg = settings?.shipping || {};

  const [paymentMethod, setPaymentMethod] = useState(
    paymentCfg.razorpayEnabled && razorpayConfig.configured ? 'Razorpay' : 'COD'
  );
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    street: '',
    city: '',
    district: '',
    state: 'Tamil Nadu',
    pinCode: '',
    orderNotes: '',
  });

  useEffect(() => {
    if (user) {
      const def = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
      setForm((prev) => ({
        ...prev,
        fullName: def?.fullName || prev.fullName || user.name || '',
        mobile: def?.mobile || prev.mobile || user.mobile || '',
        email: def?.email || prev.email || user.email || '',
        street: def?.street || prev.street,
        city: def?.city || prev.city,
        district: def?.district || prev.district,
        state: def?.state || prev.state,
        pinCode: def?.pinCode || prev.pinCode,
      }));
    }
  }, [user]);

  useEffect(() => {
    if (paymentMethod === 'COD' && !paymentCfg.codEnabled && paymentCfg.razorpayEnabled) {
      setPaymentMethod('Razorpay');
    } else if (paymentMethod === 'Razorpay' && !paymentCfg.razorpayEnabled && paymentCfg.codEnabled) {
      setPaymentMethod('COD');
    }
  }, [paymentCfg, paymentMethod]);

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-ink">No Items to Checkout</h1>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 rounded-full bg-sage-500 text-white text-sm font-medium"
        >
          Browse Jewellery
        </Link>
      </div>
    );
  }

  const codExtra = paymentMethod === 'COD' ? Number(paymentCfg.codCharge || 0) : 0;
  const finalTotal = totalAmount + codExtra;

  const selectSavedAddress = (addr) => {
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      mobile: addr.mobile,
      email: addr.email || user?.email || prev.email,
      street: addr.street,
      city: addr.city,
      district: addr.district,
      state: addr.state,
      pinCode: addr.pinCode,
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const payloadItems = items.map((i) => ({
      productId: i.product?._id || i.productId,
      variantLabel: i.variantLabel || '',
      quantity: i.quantity,
    }));

    const shippingAddress = {
      fullName: form.fullName,
      mobile: form.mobile,
      email: form.email,
      street: form.street,
      city: form.city,
      district: form.district,
      state: form.state,
      pinCode: form.pinCode,
    };

    try {
      if (paymentMethod === 'COD') {
        const { data } = await api.post('/orders/cod', {
          items: payloadItems,
          couponCode: coupon?.code || '',
          shippingAddress,
          orderNotes: form.orderNotes,
        });
        await clearCart();
        addToast('Order confirmed! Thank you for shopping with Scribbiles.');
        navigate(`/order-confirmation/${data.order.orderNumber}`, { state: { order: data.order } });
      } else {
        const { data } = await api.post('/orders/razorpay/create', {
          items: payloadItems,
          couponCode: coupon?.code || '',
          shippingAddress,
          orderNotes: form.orderNotes,
        });

        if (!window.Razorpay) {
          addToast('Razorpay SDK failed to load. Please refresh or choose Cash on Delivery.', 'error');
          setSubmitting(false);
          return;
        }

        const options = {
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: 'SCRIBBILES',
          description: 'Handmade Droplet Resin Jewellery',
          order_id: data.razorpayOrderId,
          prefill: {
            name: form.fullName,
            email: form.email,
            contact: form.mobile,
          },
          theme: { color: '#5F7E66' },
          handler: async (response) => {
            try {
              const verifyRes = await api.post('/orders/razorpay/verify', {
                orderId: data.orderId,
                ...response,
              });
              await clearCart();
              addToast('Payment successful! Your order is confirmed.');
              navigate(`/order-confirmation/${verifyRes.data.order.orderNumber}`, {
                state: { order: verifyRes.data.order },
              });
            } catch (err) {
              addToast(err.response?.data?.message || 'Payment verification failed.', 'error');
            }
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
          Secure Checkout
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink mt-1">
          Delivery & Payment
        </h1>
        <div className="mt-3 flex flex-wrap gap-4 text-xs sm:text-sm text-sage-600 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="w-4 h-4" />
            Delivery available {shippingCfg.coverage || 'all over India'}.
          </span>
          <span>•</span>
          <span>
            Estimated delivery within {shippingCfg.estimatedDelivery || '5–7 business days'}.
          </span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Shipping Address & Payment */}
        <div className="lg:col-span-7 space-y-6">
          {user?.addresses?.length > 0 && (
            <div className="bg-warmwhite rounded-2xl border border-beige p-5 space-y-3">
              <p className="text-xs uppercase tracking-wider font-semibold text-ink-muted flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-gold-500" />
                Use a Saved Address
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {user.addresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => selectSavedAddress(addr)}
                    className="text-left p-3.5 rounded-xl border border-beige hover:border-gold-400 bg-ivory transition text-xs space-y-0.5"
                  >
                    <p className="font-semibold text-ink">{addr.label} — {addr.fullName}</p>
                    <p className="text-ink-muted truncate">{addr.street}</p>
                    <p className="text-ink-muted">
                      {addr.city}, {addr.state} - {addr.pinCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
            <h2 className="font-serif text-2xl font-bold text-ink">Shipping Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">
                  Customer Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">
                House / Street Address *
              </label>
              <input
                type="text"
                required
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                placeholder="Door No., Building, Street, Area"
                className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">District *</label>
                <input
                  type="text"
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">State *</label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  title="Enter a valid 6-digit Indian PIN code"
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                  placeholder="6-digit PIN"
                  className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">
                Order Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={form.orderNotes}
                onChange={(e) => setForm({ ...form, orderNotes: e.target.value })}
                placeholder="Gift note or delivery instructions..."
                className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
            <h2 className="font-serif text-2xl font-bold text-ink">Payment Method</h2>

            <div className="space-y-3">
              {paymentCfg.razorpayEnabled && (
                <label
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer transition ${
                    paymentMethod === 'Razorpay'
                      ? 'border-sage-500 bg-sage-50/70'
                      : 'border-beige bg-ivory hover:border-gold-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Razorpay"
                    checked={paymentMethod === 'Razorpay'}
                    onChange={() => setPaymentMethod('Razorpay')}
                    className="mt-1 text-sage-500"
                  />
                  <CreditCard className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-ink">
                      Razorpay Secure Online Payment (UPI, Cards, Netbanking)
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {razorpayConfig.configured
                        ? 'Encrypted payment processed securely via Razorpay.'
                        : 'Configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in backend .env to accept live online payments.'}
                    </p>
                  </div>
                </label>
              )}

              {paymentCfg.codEnabled && (
                <label
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer transition ${
                    paymentMethod === 'COD'
                      ? 'border-sage-500 bg-sage-50/70'
                      : 'border-beige bg-ivory hover:border-gold-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="mt-1 text-sage-500"
                  />
                  <Banknote className="w-5 h-5 text-sage-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-ink">
                      Cash on Delivery (COD)
                      {paymentCfg.codCharge > 0 ? ` (+${formatINR(paymentCfg.codCharge)} fee)` : ''}
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Pay in cash or UPI upon delivery at your doorstep across India.
                    </p>
                  </div>
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-luxury space-y-5 sticky top-28">
            <h2 className="font-serif text-2xl font-bold text-ink">Order Summary</h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => {
                const product = item.product || {};
                const unitPrice = getItemUnitPrice(item);
                return (
                  <div
                    key={`${product._id}-${item.variantLabel || 'd'}`}
                    className="flex items-center gap-3 pb-3 border-b border-beige/60"
                  >
                    <img
                      src={resolveImageUrl(product.images?.[0]?.url)}
                      alt={product.name}
                      className="w-14 h-14 rounded-xl object-cover border border-beige"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{product.name}</p>
                      <p className="text-xs text-ink-muted">
                        Qty: {item.quantity}
                        {item.variantLabel ? ` • ${item.variantLabel}` : ''}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-ink">
                      {formatINR(unitPrice * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 text-sm pt-1">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>Delivery Charges</span>
                <span>{shippingCharge === 0 ? 'FREE' : formatINR(shippingCharge)}</span>
              </div>
              {codExtra > 0 && (
                <div className="flex justify-between text-ink-muted">
                  <span>COD Handling Fee</span>
                  <span>{formatINR(codExtra)}</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-sage-600 font-medium">
                  <span>Coupon ({coupon?.code})</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-bold text-ink pt-3 border-t border-beige">
                <span>Total Payable</span>
                <span>{formatINR(finalTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-sage-500 hover:bg-sage-600 text-white font-medium text-sm shadow-md transition disabled:opacity-60"
            >
              {submitting
                ? 'Processing Order...'
                : paymentMethod === 'Razorpay'
                ? `Pay ${formatINR(finalTotal)} with Razorpay`
                : `Confirm Order (${formatINR(finalTotal)})`}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-ink-soft">
              <ShieldCheck className="w-4 h-4 text-sage-500" />
              <span>Handpacked safely in Tamil Nadu • 5–7 business days delivery</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
