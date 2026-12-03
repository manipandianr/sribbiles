import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, Tag, ArrowRight, ShoppingBag, Truck, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { formatINR } from '../utils/formatters';
import { resolveImageUrl, handleImgError } from '../utils/imageUrl';
import { useToast } from '../components/common/ToastProvider';

export default function CartPage() {
  const {
    items,
    subtotal,
    shippingCharge,
    discountAmount,
    totalAmount,
    coupon,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    getItemUnitPrice,
  } = useCart();
  const { settings } = useSettings();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const shippingCfg = settings?.shipping || {};
  const threshold = shippingCfg.freeShippingThreshold ?? 1499;
  const remainingForFree = Math.max(0, threshold - subtotal);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      const res = await applyCoupon(couponInput.trim());
      addToast(`Coupon ${res.code} applied! Saved ${formatINR(res.discount)}`);
      setCouponInput('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Invalid coupon code.', 'error');
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-cream border border-beige mx-auto flex items-center justify-center text-gold-500">
          <ShoppingBag className="w-9 h-9" />
        </div>
        <h1 className="font-serif text-4xl font-bold text-ink">Your Jewellery Bag is Empty</h1>
        <p className="text-ink-muted max-w-md mx-auto">
          Discover handcrafted droplet resin necklaces, bracelets, and rings inspired by nature.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium transition"
        >
          Continue Shopping
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
            Your Selection
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink mt-1">Shopping Cart</h1>
        </div>
        <Link to="/shop" className="text-sm font-medium text-sage-600 hover:text-gold-600">
          ← Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {remainingForFree > 0 ? (
            <div className="rounded-2xl bg-sage-50 border border-sage-200 px-5 py-3.5 flex items-center gap-3 text-xs sm:text-sm text-sage-600">
              <Truck className="w-5 h-5 shrink-0" />
              <span>
                Add <strong>{formatINR(remainingForFree)}</strong> more to unlock{' '}
                <strong>FREE shipping</strong> across India!
              </span>
            </div>
          ) : (
            <div className="rounded-2xl bg-sage-50 border border-sage-200 px-5 py-3.5 flex items-center gap-3 text-xs sm:text-sm text-sage-600 font-medium">
              <Truck className="w-5 h-5 shrink-0" />
              <span>Yay! Your order qualifies for FREE Pan-India shipping.</span>
            </div>
          )}

          {items.map((item) => {
            const product = item.product || {};
            const pid = product._id || item.productId;
            const unitPrice = getItemUnitPrice(item);
            return (
              <div
                key={`${pid}-${item.variantLabel || 'default'}`}
                className="bg-warmwhite rounded-2xl border border-beige p-4 sm:p-5 shadow-card3d flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <Link to={`/product/${product.slug || pid}`} className="shrink-0">
                  <img
                    src={resolveImageUrl(product.images?.[0]?.url)}
                    alt={product.name}
                    onError={handleImgError}
                    className="w-24 h-24 rounded-xl object-cover border border-beige"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    to={`/product/${product.slug || pid}`}
                    className="font-serif text-xl font-semibold text-ink hover:text-gold-600 transition block truncate"
                  >
                    {product.name}
                  </Link>
                  {item.variantLabel && (
                    <p className="text-xs text-sage-600 font-medium">Option: {item.variantLabel}</p>
                  )}
                  <p className="text-sm font-semibold text-ink">{formatINR(unitPrice)}</p>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-beige bg-ivory">
                    <button
                      type="button"
                      onClick={() => updateQuantity(pid, item.variantLabel || '', item.quantity - 1)}
                      className="p-2 text-ink hover:text-gold-600"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(pid, item.variantLabel || '', item.quantity + 1)}
                      className="p-2 text-ink hover:text-gold-600"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="font-semibold text-ink w-20 text-right">
                    {formatINR(unitPrice * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(pid, item.variantLabel || '')}
                    className="p-2 rounded-lg text-ink-soft hover:text-rose-600 hover:bg-rose-50 transition"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-warmwhite rounded-3xl border border-beige p-6 shadow-luxury space-y-5 sticky top-28">
            <h2 className="font-serif text-2xl font-bold text-ink">Order Summary</h2>

            {/* Coupon */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted block">
                Coupon Code
              </label>
              {coupon ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-sage-50 border border-sage-200 text-sm text-sage-600">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Tag className="w-4 h-4" />
                    {coupon.code} (-{formatINR(discountAmount)})
                  </span>
                  <button type="button" onClick={removeCoupon} className="hover:text-rose-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Try NATURE10"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm uppercase focus:outline-none focus:border-gold-400"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-4 py-2.5 rounded-xl bg-ink text-warmwhite text-xs font-semibold hover:bg-gold-600 transition"
                  >
                    {applying ? '...' : 'Apply'}
                  </button>
                </div>
              )}
            </form>

            <div className="space-y-2.5 text-sm border-t border-beige pt-4">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-medium text-ink">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>Delivery Charges</span>
                <span className="font-medium text-ink">
                  {shippingCharge === 0 ? 'FREE' : formatINR(shippingCharge)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sage-600 font-medium">
                  <span>Coupon Discount</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-ink pt-3 border-t border-beige">
                <span>Total Amount</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white font-medium text-sm shadow-sm flex items-center justify-center gap-2 transition"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-center text-ink-soft">
              Delivery available all over India • Estimated {shippingCfg.estimatedDelivery || '5–7 business days'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
