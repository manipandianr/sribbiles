import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Zap,
  Truck,
  ShieldCheck,
  Sparkles,
  Minus,
  Plus,
  Star,
  ChevronRight,
} from 'lucide-react';
import api from '../api/client';
import { formatINR, formatDate } from '../utils/formatters';
import { resolveImageUrl, handleImgError } from '../utils/imageUrl';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../components/common/ToastProvider';
import DropletLoader from '../components/common/DropletLoader';
import ProductCard from '../components/common/ProductCard';
import Tilt3DCard from '../components/common/Tilt3DCard';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user, isInWishlist, toggleWishlist } = useAuth();
  const { settings } = useSettings();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form
  const [revName, setRevName] = useState('');
  const [revLocation, setRevLocation] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    if (user?.name && !revName) setRevName(user.name);
  }, [user, revName]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActiveImageIdx(0);
    setQuantity(1);

    api
      .get(`/products/${idOrSlug}`)
      .then(async ({ data }) => {
        if (!active) return;
        const p = data.product;
        setProduct(p);
        setRelated(data.related || []);
        setSelectedVariant(p.variants?.[0]?.label || '');
        const revRes = await api.get('/reviews', { params: { product: p._id } });
        if (active) setReviews(revRes.data.reviews || []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Product not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrSlug]);

  if (loading) return <DropletLoader label="Loading piece details..." />;

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-ink">Piece Unavailable</h1>
        <p className="text-ink-muted">{error || 'This handcrafted item could not be found.'}</p>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 rounded-full bg-sage-500 text-white text-sm font-medium"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [{ url: '' }];
  const activeImg = resolveImageUrl(images[activeImageIdx]?.url);
  const wished = isInWishlist(product._id);

  const variantObj = product.variants?.find((v) => v.label === selectedVariant);
  const finalPrice = Math.max(0, product.price + (variantObj?.priceAdjustment || 0));
  const inStock = product.stock > 0;
  const shipping = settings?.shipping || {};

  const handleAddToCart = async () => {
    if (!inStock) return;
    await addToCart(product, quantity, selectedVariant);
    addToast(`${product.name} added to your bag`);
    navigate('/cart');
  };

  const handleBuyNow = async () => {
    if (!inStock) return;
    await addToCart(product, quantity, selectedVariant);
    navigate('/checkout');
  };

  const handleWishlist = async () => {
    const res = await toggleWishlist(product._id);
    if (res.requiresAuth) {
      addToast('Please log in to save to wishlist.', 'error');
      navigate('/login');
      return;
    }
    addToast(res.added ? 'Saved to your wishlist' : 'Removed from wishlist');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingRev(true);
    try {
      const { data } = await api.post('/reviews', {
        product: product._id,
        customerName: revName,
        customerLocation: revLocation || 'India',
        rating: revRating,
        title: revTitle,
        comment: revComment,
      });
      setReviews((prev) => [data.review, ...prev]);
      setRevTitle('');
      setRevComment('');
      addToast('Review published! Thank you.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to submit review.', 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-ink-muted mb-8">
        <Link to="/" className="hover:text-gold-600">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-gold-600">
          Shop
        </Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/category/${product.category.slug}`} className="hover:text-gold-600">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-ink font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left: Image Gallery with Interactive Close-Up Zoom + Detail Parts */}
        <div className="lg:col-span-6 space-y-4">
          <Tilt3DCard intensity={4}>
            <div
              onMouseEnter={() => setZoomActive(true)}
              onMouseLeave={() => setZoomActive(false)}
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setZoomOrigin({
                  x: ((e.clientX - r.left) / r.width) * 100,
                  y: ((e.clientY - r.top) / r.height) * 100,
                });
              }}
              className="rounded-3xl overflow-hidden bg-cream border border-beige shadow-luxury aspect-[4/4.2] relative cursor-zoom-in"
            >
              <img
                src={activeImg}
                alt={product.name}
                onError={handleImgError}
                style={
                  zoomActive
                    ? {
                        transform: 'scale(2.15)',
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : undefined
                }
                className="w-full h-full object-cover transition-transform duration-200 ease-out"
              />
              <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-warmwhite/90 text-[11px] font-semibold text-ink shadow-sm">
                Move cursor to zoom closely
              </span>
              {product.discountPercentage > 0 && (
                <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-gold-400 text-white text-xs font-semibold shadow-sm">
                  {product.discountPercentage}% OFF
                </span>
              )}
            </div>
          </Tilt3DCard>

          {/* Close-Up Parts & Detail Crops of this Product */}
          <div className="bg-warmwhite/90 rounded-2xl border border-beige p-3.5 space-y-2">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-sage-600">
              Close-Up Product Parts & Detail View
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Centerpiece Zoom', pos: '50% 45%', scale: 'scale-[2.1]' },
                { label: 'Droplet Clarity', pos: '35% 65%', scale: 'scale-[2.3]' },
                { label: 'Chain & Finish', pos: '68% 35%', scale: 'scale-[2.0]' },
              ].map((part) => (
                <div key={part.label} className="space-y-1 text-center">
                  <div className="aspect-square rounded-xl overflow-hidden border border-beige bg-cream">
                    <img
                      src={activeImg}
                      alt={`${product.name} ${part.label}`}
                      onError={handleImgError}
                      style={{ transformOrigin: part.pos }}
                      className={`w-full h-full object-cover ${part.scale}`}
                    />
                  </div>
                  <span className="block text-[11px] font-medium text-ink-muted">{part.label}</span>
                </div>
              ))}
            </div>
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition shrink-0 ${
                    idx === activeImageIdx
                      ? 'border-gold-400 shadow-md scale-[1.03]'
                      : 'border-beige opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveImageUrl(img.url)}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="text-xs uppercase tracking-[0.18em] text-sage-600 font-semibold">
                {product.category?.name || 'Handmade Resin'}
              </span>
              <span className="text-xs text-ink-soft">• SKU: {product.sku}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-ink leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.ratingAverage || 5)
                        ? 'fill-gold-400 text-gold-400'
                        : 'text-beige-dark'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-ink-muted">
                {product.reviewCount > 0 ? `${product.reviewCount} customer review(s)` : 'Handcrafted Signature Piece'}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 pb-5 border-b border-beige">
            <span className="text-3xl font-bold text-ink">{formatINR(finalPrice)}</span>
            {product.originalPrice > finalPrice && (
              <>
                <span className="text-lg text-ink-soft line-through">
                  {formatINR(product.originalPrice)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-600 text-xs font-semibold">
                  Save {formatINR(product.originalPrice - finalPrice)}
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-ink-muted leading-relaxed text-sm sm:text-base">{product.description}</p>

          {/* Stock */}
          <div className="flex items-center gap-2 text-sm">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                !inStock ? 'bg-rose-500' : product.stock <= 5 ? 'bg-amber-500' : 'bg-sage-500'
              }`}
            />
            <span className="font-medium text-ink">
              {!inStock
                ? 'Currently Out of Stock'
                : product.stock <= 5
                ? `Hurry — only ${product.stock} handcrafted pieces left`
                : `In Stock (${product.stock} available)`}
            </span>
          </div>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="space-y-2.5">
              <label className="block text-xs uppercase tracking-wider font-semibold text-ink-muted">
                {product.variantType || 'Select Option'}
              </label>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setSelectedVariant(v.label)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
                      selectedVariant === v.label
                        ? 'bg-sage-500 text-white border-sage-500 shadow-sm'
                        : 'bg-warmwhite text-ink border-beige hover:border-gold-400'
                    }`}
                  >
                    {v.label}
                    {v.priceAdjustment > 0 ? ` (+${formatINR(v.priceAdjustment)})` : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              {/* Qty */}
              <div className="inline-flex items-center rounded-xl border border-beige bg-warmwhite">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-ink hover:text-gold-600"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  className="p-3 text-ink hover:text-gold-600"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 min-w-[160px] py-3.5 px-6 rounded-xl bg-sage-500 hover:bg-sage-600 text-white font-medium text-sm inline-flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className={`p-3.5 rounded-xl border transition ${
                  wished
                    ? 'bg-rose-50 border-rose-200 text-rose-500'
                    : 'bg-warmwhite border-beige text-ink-muted hover:text-rose-500'
                }`}
                aria-label="Add to wishlist"
              >
                <Heart className={`w-5 h-5 ${wished ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!inStock}
              className="w-full py-3.5 px-6 rounded-xl bg-ink hover:bg-gold-600 text-warmwhite font-medium text-sm inline-flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50"
            >
              <Zap className="w-4 h-4 text-gold-300" />
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Delivery & Care Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3">
            <div className="rounded-2xl bg-warmwhite border border-beige p-4 flex items-start gap-3">
              <Truck className="w-5 h-5 text-sage-500 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-semibold text-ink">
                  Estimated Delivery: {shipping.estimatedDelivery || '5–7 business days'}
                </p>
                <p className="text-ink-muted">
                  Delivery available {shipping.coverage || 'all over India'} from Tamil Nadu. Free shipping above{' '}
                  {formatINR(shipping.freeShippingThreshold ?? 1499)}.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-warmwhite border border-beige p-4 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-semibold text-ink">Handmade Resin Care</p>
                <p className="text-ink-muted line-clamp-3">{product.careInstructions}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-sage-50/70 border border-sage-100 p-4 flex items-center gap-3 text-xs text-sage-600">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>
              Each Scribbiles droplet is poured in small batches—subtle botanical variations make your piece uniquely yours.
            </span>
          </div>
        </div>
      </div>

      {/* Product Care & Reviews Section */}
      <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 pt-12 border-t border-beige">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-serif text-3xl font-bold text-ink">Product Care Instructions</h2>
          <p className="text-sm text-ink-muted leading-relaxed">{product.careInstructions}</p>

          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 bg-warmwhite rounded-2xl border border-beige p-6 space-y-3 shadow-card3d"
          >
            <h3 className="font-serif text-xl font-semibold text-ink">Leave a Review</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Your Name"
                className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm focus:outline-none focus:border-gold-400"
              />
              <input
                type="text"
                value={revLocation}
                onChange={(e) => setRevLocation(e.target.value)}
                placeholder="City, State"
                className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm focus:outline-none focus:border-gold-400"
              />
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-ink-muted">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRevRating(star)}
                  className="p-0.5"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= revRating ? 'fill-gold-400 text-gold-400' : 'text-beige-dark'
                    }`}
                  />
                </button>
              ))}
            </div>
            <input
              type="text"
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Review headline (optional)"
              className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm focus:outline-none focus:border-gold-400"
            />
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Share what you loved about this handcrafted piece..."
              className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm focus:outline-none focus:border-gold-400"
            />
            <button
              type="submit"
              disabled={submittingRev}
              className="px-5 py-2.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium transition disabled:opacity-60"
            >
              {submittingRev ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-3xl font-bold text-ink">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="rounded-2xl bg-warmwhite border border-beige p-8 text-center text-sm text-ink-muted">
              No reviews yet for this piece. Be the first to share your thoughts!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r._id} className="rounded-2xl bg-warmwhite border border-beige p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < r.rating ? 'fill-gold-400 text-gold-400' : 'text-beige-dark'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-ink-soft">{formatDate(r.createdAt)}</span>
                  </div>
                  {r.title && <h4 className="font-serif text-lg font-semibold text-ink">{r.title}</h4>}
                  <p className="text-sm text-ink-muted">{r.comment}</p>
                  <p className="text-xs font-medium text-sage-600">
                    — {r.customerName} ({r.customerLocation || 'India'})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-16 pt-12 border-t border-beige">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink mb-8">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
