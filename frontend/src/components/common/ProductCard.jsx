import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import Tilt3DCard from './Tilt3DCard';
import { formatINR } from '../../utils/formatters';
import { resolveImageUrl, handleImgError } from '../../utils/imageUrl';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from './ToastProvider';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useAuth();
  const { addToast } = useToast();

  const primaryImg = resolveImageUrl(product.images?.[0]?.url);
  const wished = isInWishlist(product._id);
  const inStock = product.stock > 0;

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(product._id);
    if (res.requiresAuth) {
      addToast('Please sign in to save pieces to your wishlist.', 'error');
      navigate('/login');
      return;
    }
    addToast(res.added ? 'Added to your wishlist' : 'Removed from wishlist');
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    try {
      await addToCart(product, 1);
      addToast(`${product.name} added to bag`);
      navigate(`/product/${product.slug || product._id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to add to bag', 'error');
    }
  };

  return (
    <Tilt3DCard intensity={5}>
      <div className="group h-full flex flex-col bg-warmwhite rounded-2xl border border-beige/80 shadow-card3d hover:shadow-luxury transition-all duration-300 overflow-hidden">
        {/* Image Container */}
        <Link to={`/product/${product.slug || product._id}`} className="relative aspect-[4/4.3] overflow-hidden bg-cream">
          <img
            src={primaryImg}
            alt={product.name}
            loading="lazy"
            onError={handleImgError}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.discountPercentage > 0 && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide bg-gold-400 text-white shadow-sm">
                {product.discountPercentage}% OFF
              </span>
            )}
            {product.isNewArrival && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-warmwhite/90 text-sage-600 border border-sage-200 backdrop-blur-sm">
                New
              </span>
            )}
            {product.isBestSeller && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-warmwhite/90 text-gold-600 border border-gold-200 backdrop-blur-sm">
                Bestseller
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={handleWishlist}
            aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-sm ${
              wished
                ? 'bg-rose-50 text-rose-500 border border-rose-200'
                : 'bg-warmwhite/85 text-ink-muted hover:text-rose-500 border border-beige'
            }`}
          >
            <Heart className={`w-4 h-4 ${wished ? 'fill-rose-500' : ''}`} />
          </button>

          {/* Quick View Pill on Hover */}
          <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-warmwhite/95 text-ink text-xs font-medium shadow-md border border-beige">
              <Eye className="w-3.5 h-3.5 text-gold-500" />
              View Details
            </span>
          </div>
        </Link>

        {/* Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] uppercase tracking-[0.14em] text-sage-600 font-semibold">
                {product.category?.name || 'Resin Jewellery'}
              </span>
              <span
                className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                  !inStock
                    ? 'bg-rose-50 text-rose-600'
                    : product.stock <= 5
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-sage-50 text-sage-600'
                }`}
              >
                {!inStock ? 'Sold Out' : product.stock <= 5 ? `Only ${product.stock} left` : 'In Stock'}
              </span>
            </div>

            <Link to={`/product/${product.slug || product._id}`}>
              <h3 className="font-serif text-lg sm:text-xl font-semibold text-ink leading-snug group-hover:text-gold-600 transition-colors line-clamp-2">
                {product.name}
              </h3>
            </Link>
          </div>

          <div className="pt-2 border-t border-beige/60 space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-semibold text-ink">{formatINR(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-ink-soft line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  inStock
                    ? 'bg-sage-500 hover:bg-sage-600 text-white shadow-sm hover:shadow-md active:scale-[0.98]'
                    : 'bg-beige text-ink-soft cursor-not-allowed'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <Link
                to={`/product/${product.slug || product._id}`}
                className="px-3 py-2.5 rounded-xl border border-beige hover:border-gold-400 text-xs sm:text-sm font-medium text-ink hover:text-gold-600 transition-colors"
              >
                Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Tilt3DCard>
  );
}
