import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Gem,
  FolderTree,
  Tags,
  ShoppingBag,
  Users,
  TicketPercent,
  Image,
  Star,
  Truck,
  MessageSquare,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_LINKS = [
  { label: 'Overview', to: '/admin', end: true, icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Gem },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Prices & Stock', to: '/admin/pricing-stock', icon: Tags },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Coupons', to: '/admin/coupons', icon: TicketPercent },
  { label: 'Banners & Content', to: '/admin/content', icon: Image },
  { label: 'Reviews', to: '/admin/reviews', icon: Star },
  { label: 'Delivery & Payment', to: '/admin/delivery-payment', icon: Truck },
  { label: 'Messages', to: '/admin/messages', icon: MessageSquare },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const SidebarBody = () => (
    <div className="flex flex-col h-full justify-between p-5 bg-warmwhite border-r border-beige">
      <div>
        <div className="pb-5 border-b border-beige">
          <p className="font-serif text-2xl font-bold tracking-[0.14em] text-ink">SCRIBBILES</p>
          <p className="text-[11px] uppercase tracking-[0.16em] text-gold-600 font-semibold">
            Admin Studio
          </p>
        </div>

        <nav className="mt-5 space-y-1">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-sage-500 text-white shadow-sm'
                      : 'text-ink-muted hover:bg-cream hover:text-ink'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-beige space-y-2">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl border border-beige hover:border-gold-400 text-xs font-semibold text-ink transition"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Storefront
        </Link>
        <button
          onClick={() => {
            logout();
            navigate('/admin/login');
          }}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl bg-cream hover:bg-rose-50 text-xs font-semibold text-ink-muted hover:text-rose-600 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="w-64 h-full" onClick={(e) => e.stopPropagation()}>
            <SidebarBody />
          </div>
        </div>
      )}

      {/* Main Panel */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-warmwhite/90 backdrop-blur-md border-b border-beige px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl hover:bg-cream text-ink"
              aria-label="Toggle admin sidebar"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="text-xs sm:text-sm font-medium text-ink-muted">
              Manage SCRIBBILES Store • Tamil Nadu
            </span>
          </div>
          <div className="text-xs sm:text-sm font-medium text-ink">
            Signed in as <span className="text-sage-600 font-semibold">{user?.name}</span>
          </div>
        </header>

        <main className="p-4 sm:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
