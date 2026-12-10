import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  ChevronDown,
  MapPin,
  Sparkles,
  Gem,
  Crown,
  CircleDot,
  Leaf,
  Star,
  Flame,
  Gift,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';

const CATEGORY_STRIP = [
  { label: 'For You', to: '/', icon: Sparkles },
  { label: 'All Pieces', to: '/shop', icon: Gift },
  { label: 'Necklaces', to: '/category/necklaces', icon: Gem },
  { label: 'Bracelets', to: '/category/bracelets', icon: CircleDot },
  { label: 'Rings', to: '/category/rings', icon: Crown },
  { label: 'Earrings', to: '/category/earrings', icon: Leaf },
  { label: 'New Arrivals', to: '/shop?sort=newest', icon: Flame },
  { label: 'Best Sellers', to: '/shop?sort=bestseller', icon: Star },
];

export default function Navbar() {
  const { user, wishlist, logout } = useAuth();
  const { itemCount } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const announcement = settings?.announcementBar;

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/shop${searchQuery.trim() ? `?search=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-warmwhite/95 backdrop-blur-md border-b border-beige shadow-sm">
      {/* Top Announcement & Location Strip */}
      {announcement?.enabled && announcement?.text && (
        <div className="bg-sage-600 text-warmwhite text-[11px] sm:text-xs py-1.5 px-4 flex flex-wrap items-center justify-between gap-2 max-w-full">
          <span className="font-medium tracking-wide truncate">{announcement.text}</span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-sage-100 font-medium">
            <MapPin className="w-3.5 h-3.5" />
            Tamil Nadu • Delivering All Over India (5–7 Days)
          </span>
        </div>
      )}

      {/* Main Search & Utility Bar (Flipkart-inspired, SCRIBBILES luxury theme) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3 sm:gap-6">
        {/* Logo */}
        <Link to="/" className="shrink-0 group">
          <img
            src="/logo-scribbiles.jpg"
            alt="SCRIBBILES — From the Hands of Nature"
            className="h-11 sm:h-13 w-auto rounded-xl object-contain border border-gold-300 shadow-sm group-hover:scale-105 transition-transform"
          />
        </Link>

        {/* Wide Inline Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-sage-600 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for Necklaces, Bracelets, Rings, Earrings..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-sage-50/70 border border-sage-200 focus:border-sage-500 focus:bg-warmwhite focus:outline-none text-sm text-ink placeholder:text-ink-soft transition"
            />
          </div>
        </form>

        {/* Right Actions: Login Dropdown, More Dropdown, Cart */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {/* Login / Account Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setLoginOpen(true)}
            onMouseLeave={() => setLoginOpen(false)}
          >
            <Link
              to={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-sage-50 text-sm font-semibold text-ink transition"
            >
              {user?.role === 'admin' ? (
                <ShieldCheck className="w-4 h-4 text-gold-600" />
              ) : (
                <User className="w-4 h-4 text-sage-600" />
              )}
              <span className="hidden sm:inline">
                {user ? user.name.split(' ')[0] : 'Login'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-ink-soft" />
            </Link>

            {loginOpen && (
              <div className="absolute right-0 top-full pt-1 w-56 z-50">
                <div className="bg-warmwhite rounded-2xl border border-beige shadow-luxury p-2 space-y-1 text-sm">
                  {user ? (
                    <>
                      <Link
                        to="/account"
                        className="block px-3 py-2 rounded-xl hover:bg-sage-50 text-ink font-medium"
                      >
                        My Profile & Orders
                      </Link>
                      <Link
                        to="/account?tab=wishlist"
                        className="block px-3 py-2 rounded-xl hover:bg-sage-50 text-ink font-medium"
                      >
                        Wishlist ({wishlist.length})
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="block px-3 py-2 rounded-xl bg-gold-100/60 text-gold-600 font-semibold"
                        >
                          Admin Studio
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setLoginOpen(false);
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 font-medium border-t border-beige mt-1 pt-2 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="block px-3 py-2 rounded-xl hover:bg-sage-50 text-ink font-semibold"
                      >
                        Customer Login / Google
                      </Link>
                      <Link
                        to="/register"
                        className="block px-3 py-2 rounded-xl hover:bg-sage-50 text-ink-muted"
                      >
                        New Customer? Sign Up
                      </Link>
                      <Link
                        to="/admin/login"
                        className="block px-3 py-2 rounded-xl hover:bg-gold-100/50 text-gold-600 font-semibold border-t border-beige mt-1 pt-2"
                      >
                        Admin Studio Login
                      </Link>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* More Dropdown */}
          <div
            className="relative hidden md:block"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl hover:bg-sage-50 text-sm font-medium text-ink transition"
            >
              More
              <ChevronDown className="w-3.5 h-3.5 text-ink-soft" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full pt-1 w-48 z-50">
                <div className="bg-warmwhite rounded-2xl border border-beige shadow-luxury p-2 space-y-1 text-sm">
                  <Link to="/about" className="block px-3 py-2 rounded-xl hover:bg-sage-50">
                    About Us
                  </Link>
                  <Link to="/contact" className="block px-3 py-2 rounded-xl hover:bg-sage-50">
                    Contact & WhatsApp
                  </Link>
                  <Link to="/faq" className="block px-3 py-2 rounded-xl hover:bg-sage-50">
                    FAQs
                  </Link>
                  <Link
                    to={user ? '/account?tab=wishlist' : '/login'}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sage-50"
                  >
                    <span>Wishlist</span>
                    <Heart className="w-3.5 h-3.5 text-rose-500" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-sm font-semibold shadow-sm transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-gold-400 text-white text-[11px] font-bold leading-none">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Bottom Icon Category Strip (Flipkart-inspired navigation adapted for SCRIBBILES) */}
      <nav className="border-t border-beige/80 bg-warmwhite/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 overflow-x-auto py-2 no-scrollbar">
          {CATEGORY_STRIP.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 min-w-[68px] px-2 py-1 rounded-xl transition shrink-0 ${
                    isActive
                      ? 'text-sage-600 bg-sage-50 font-semibold'
                      : 'text-ink-muted hover:text-sage-600 hover:bg-sage-50/50'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px] sm:text-xs whitespace-nowrap">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
