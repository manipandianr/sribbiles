import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, Menu, X, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSettings } from '../../context/SettingsContext';
import SearchModal from './SearchModal';

export default function Navbar() {
  const { user, wishlist } = useAuth();
  const { itemCount } = useCart();
  const { settings } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Necklaces', to: '/category/necklaces' },
    { label: 'Bracelets', to: '/category/bracelets' },
    { label: 'Rings', to: '/category/rings' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  const announcement = settings?.announcementBar;

  return (
    <>
      <header className="sticky top-0 z-50">
        {announcement?.enabled && announcement?.text && (
          <div className="bg-sage-500 text-warmwhite text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide font-medium">
            {announcement.text}
          </div>
        )}

        <div className="glass-ivory border-b border-beige/90 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-ink hover:bg-cream transition"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Brand Logo & Tagline */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sage-100 via-warmwhite to-gold-200 border border-gold-300 shadow-droplet flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <span className="w-3.5 h-4.5 rounded-t-full rounded-b-[65%] bg-gradient-to-b from-sage-400 to-gold-400 inline-block shadow-inner" />
              </div>
              <div className="leading-tight">
                <span className="block font-serif text-2xl sm:text-[26px] font-bold tracking-[0.14em] text-ink">
                  {settings?.brandName || 'SCRIBBILES'}
                </span>
                <span className="block text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-gold-600 font-medium">
                  {settings?.tagline || 'From the Hands of Nature'}
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `text-sm font-medium tracking-wide transition-colors relative py-1 ${
                      isActive ? 'text-gold-600' : 'text-ink hover:text-gold-600'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-gold-400 rounded-full"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Utility Icons */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2.5 rounded-full hover:bg-cream text-ink transition"
                aria-label="Search products"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link
                to={user ? '/account?tab=wishlist' : '/login'}
                className="relative p-2.5 rounded-full hover:bg-cream text-ink transition"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-gold-400 text-white text-[10px] font-semibold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                className="relative p-2.5 rounded-full hover:bg-cream text-ink transition"
                aria-label="Shopping cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-sage-500 text-white text-[10px] font-semibold flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>

              <Link
                to={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
                className="p-2.5 rounded-full hover:bg-cream text-ink transition flex items-center gap-1.5"
                aria-label="User account"
                title={user ? 'My Account' : 'Customer & Admin Login'}
              >
                {user?.role === 'admin' ? (
                  <ShieldCheck className="w-5 h-5 text-gold-600" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </Link>
              {!user && (
                <Link
                  to="/admin/login"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-gold-300 text-xs font-semibold text-gold-600 hover:bg-gold-100/60 transition"
                >
                  Admin
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-ink/30 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="w-72 h-full bg-warmwhite p-6 flex flex-col justify-between shadow-luxury border-r border-beige"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-beige">
                  <div>
                    <p className="font-serif text-2xl font-bold tracking-[0.14em] text-ink">SCRIBBILES</p>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-gold-600">
                      From the Hands of Nature
                    </p>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-full hover:bg-cream"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-1">
                  {navLinks.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                          isActive ? 'bg-sage-50 text-sage-600' : 'text-ink hover:bg-cream'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
              </div>

              <div className="pt-4 border-t border-beige space-y-2">
                <Link
                  to={user ? '/account' : '/login'}
                  onClick={() => setMobileOpen(false)}
                  className="block w-full py-2.5 px-4 rounded-xl bg-sage-500 text-white text-center text-sm font-medium"
                >
                  {user ? `My Account (${user.name.split(' ')[0]})` : 'Customer Sign In / Register'}
                </Link>
                {(!user || user?.role === 'admin') && (
                  <Link
                    to={user?.role === 'admin' ? '/admin' : '/admin/login'}
                    onClick={() => setMobileOpen(false)}
                    className="block w-full py-2.5 px-4 rounded-xl border border-gold-300 text-gold-600 text-center text-sm font-medium"
                  >
                    {user?.role === 'admin' ? 'Admin Dashboard' : 'Admin Studio Login'}
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
