import { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { User, Package, MapPin, Heart, LogOut, Trash2, Plus, Eye } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../components/common/ToastProvider';
import { formatINR, formatDate } from '../utils/formatters';
import { resolveImageUrl } from '../utils/imageUrl';

export default function AccountPage() {
  const { user, setUser, wishlist, toggleWishlist, logout, refreshUser } = useAuth();
  const { addToCart } = useCart();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeTab = searchParams.get('tab') || 'profile';
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', mobile: user?.mobile || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    street: '',
    city: '',
    district: '',
    state: 'Tamil Nadu',
    pinCode: '',
    isDefault: true,
  });

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', mobile: user.mobile || '' });
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'orders') {
      setOrdersLoading(true);
      api
        .get('/orders/my')
        .then(({ data }) => setOrders(data.orders || []))
        .finally(() => setOrdersLoading(false));
    }
  }, [activeTab]);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', profileForm);
      setUser(data.user);
      addToast('Profile updated.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Error updating profile.', 'error');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/change-password', pwForm);
      addToast(data.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      addToast(err.response?.data?.message || 'Password update failed.', 'error');
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', addrForm);
      await refreshUser();
      setShowAddrForm(false);
      addToast('Address saved.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not save address.', 'error');
    }
  };

  const deleteAddress = async (id) => {
    try {
      await api.delete(`/auth/addresses/${id}`);
      await refreshUser();
      addToast('Address removed.');
    } catch {
      addToast('Could not remove address.', 'error');
    }
  };

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
            Customer Account
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink mt-1">
            Hello, {user?.name}
          </h1>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-beige hover:border-rose-300 text-sm text-ink-muted hover:text-rose-600 transition"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 space-y-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSearchParams({ tab: t.id })}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition ${
                  active
                    ? 'bg-sage-500 text-white shadow-sm'
                    : 'bg-warmwhite border border-beige text-ink hover:bg-cream'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </aside>

        {/* Tab Content */}
        <div className="lg:col-span-9">
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={saveProfile}
                className="bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d space-y-4"
              >
                <h2 className="font-serif text-2xl font-bold text-ink">Profile Details</h2>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">Email</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full px-4 py-2.5 rounded-xl bg-cream border border-beige text-sm text-ink-muted"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={profileForm.mobile}
                    onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium"
                >
                  Save Profile
                </button>
              </form>

              <form
                onSubmit={changePassword}
                className="bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d space-y-4"
              >
                <h2 className="font-serif text-2xl font-bold text-ink">Change Password</h2>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-ink hover:bg-gold-600 text-warmwhite text-sm font-medium transition"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-ink">My Orders</h2>
              {ordersLoading ? (
                <p className="text-sm text-ink-muted">Loading orders...</p>
              ) : orders.length === 0 ? (
                <div className="bg-warmwhite rounded-3xl border border-beige p-10 text-center space-y-3">
                  <p className="text-ink-muted">You haven’t placed any orders yet.</p>
                  <Link
                    to="/shop"
                    className="inline-block px-6 py-2.5 rounded-full bg-sage-500 text-white text-sm font-medium"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord._id}
                    className="bg-warmwhite rounded-2xl border border-beige p-5 shadow-card3d flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-semibold text-ink">{ord.orderNumber}</span>
                        <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-sage-50 text-sage-600 border border-sage-200">
                          {ord.orderStatus}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted">
                        Placed on {formatDate(ord.createdAt)} • {ord.items.length} item(s) •{' '}
                        {ord.paymentMethod} ({ord.paymentStatus})
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-ink">{formatINR(ord.totalAmount)}</span>
                      <Link
                        to={`/orders/${ord.orderNumber}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-beige hover:border-gold-400 text-xs font-semibold text-ink"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Order Details
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-ink">Saved Addresses</h2>
                <button
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage-500 text-white text-xs font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add Address
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={addAddress}
                  className="bg-warmwhite rounded-2xl border border-beige p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Label (Home/Work)"
                      value={addrForm.label}
                      onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={addrForm.fullName}
                      onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Mobile Number"
                      value={addrForm.mobile}
                      onChange={(e) => setAddrForm({ ...addrForm, mobile: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="House / Street Address"
                    value={addrForm.street}
                    onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="District"
                      value={addrForm.district}
                      onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={addrForm.state}
                      onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="PIN Code"
                      value={addrForm.pinCode}
                      onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value })}
                      className="px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-sage-500 text-white text-xs font-medium"
                  >
                    Save Address
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(user?.addresses || []).map((a) => (
                  <div
                    key={a._id}
                    className="bg-warmwhite rounded-2xl border border-beige p-5 flex justify-between items-start"
                  >
                    <div className="text-sm space-y-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-600 text-xs font-semibold">
                        {a.label} {a.isDefault ? '• Default' : ''}
                      </span>
                      <p className="font-semibold text-ink">{a.fullName}</p>
                      <p className="text-ink-muted">{a.street}</p>
                      <p className="text-ink-muted">
                        {a.city}, {a.district}, {a.state} - {a.pinCode}
                      </p>
                      <p className="text-xs text-ink-soft">Mobile: {a.mobile}</p>
                    </div>
                    <button
                      onClick={() => deleteAddress(a._id)}
                      className="p-2 text-ink-soft hover:text-rose-600"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-ink">
                My Wishlist ({wishlist.length})
              </h2>
              {wishlist.length === 0 ? (
                <div className="bg-warmwhite rounded-3xl border border-beige p-10 text-center space-y-3">
                  <p className="text-ink-muted">Your wishlist is empty.</p>
                  <Link
                    to="/shop"
                    className="inline-block px-6 py-2.5 rounded-full bg-sage-500 text-white text-sm font-medium"
                  >
                    Explore Pieces
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {wishlist.map((prod) => (
                    <div
                      key={prod._id}
                      className="bg-warmwhite rounded-2xl border border-beige p-4 shadow-card3d space-y-3"
                    >
                      <Link to={`/product/${prod.slug || prod._id}`}>
                        <img
                          src={resolveImageUrl(prod.images?.[0]?.url)}
                          alt={prod.name}
                          className="w-full aspect-square rounded-xl object-cover border border-beige"
                        />
                      </Link>
                      <div>
                        <p className="font-serif text-lg font-semibold text-ink truncate">{prod.name}</p>
                        <p className="text-sm font-bold text-ink">{formatINR(prod.price)}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            await addToCart(prod, 1);
                            addToast(`${prod.name} added to cart`);
                          }}
                          className="flex-1 py-2 rounded-xl bg-sage-500 text-white text-xs font-medium"
                        >
                          Move to Cart
                        </button>
                        <button
                          onClick={() => toggleWishlist(prod._id)}
                          className="p-2 rounded-xl border border-beige text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
