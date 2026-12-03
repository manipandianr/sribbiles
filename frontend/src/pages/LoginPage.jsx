import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, ShieldCheck, User, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/ToastProvider';

export default function LoginPage({ defaultTab = 'customer' }) {
  const { login, adminLogin, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  const [tab, setTab] = useState(defaultTab);
  const [customerMode, setCustomerMode] = useState('login'); // 'login' | 'register'

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (customerMode === 'register') {
        await register({ name, email, mobile, password });
        addToast('Account created! Welcome to Scribbiles.');
        navigate('/account', { replace: true });
      } else {
        const loggedUser = await login(email, password);
        addToast(`Welcome back, ${loggedUser.name}!`);
        navigate(loggedUser.role === 'admin' ? '/admin' : redirectTo, { replace: true });
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Authentication failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminLogin(email, password);
      addToast('Signed in to SCRIBBILES Admin Studio');
      navigate('/admin', { replace: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Only authorized admins can sign in here.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-4 py-14 bg-ivory">
      <div className="w-full max-w-md bg-warmwhite rounded-3xl border border-beige p-7 sm:p-8 shadow-luxury space-y-6">
        {/* Role Switcher: Customer & Admin on the same page */}
        <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-cream border border-beige gap-1.5">
          <button
            type="button"
            onClick={() => setTab('customer')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition ${
              tab === 'customer'
                ? 'bg-warmwhite text-ink shadow-sm border border-beige'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <User className="w-4 h-4 text-sage-600" />
            Customer Login
          </button>
          <button
            type="button"
            onClick={() => setTab('admin')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition ${
              tab === 'admin'
                ? 'bg-warmwhite text-ink shadow-sm border border-gold-300'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-gold-600" />
            Admin Login
          </button>
        </div>

        {tab === 'customer' ? (
          <>
            <div className="text-center">
              <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
                SCRIBBILES Customer
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
                {customerMode === 'login' ? 'Sign In' : 'Create Account'}
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted mt-1">
                {customerMode === 'login'
                  ? 'Sign in with any registered email ID to track orders & wishlist.'
                  : 'Register with any email ID to shop, save addresses & track orders.'}
              </p>
            </div>

            <form onSubmit={handleCustomerSubmit} className="space-y-4">
              {customerMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-ink-muted mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-muted mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-ink-muted">Password *</label>
                  {customerMode === 'login' && (
                    <Link to="/forgot-password" className="text-xs text-sage-600 hover:text-gold-600">
                      Forgot Password?
                    </Link>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {customerMode === 'login' ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    {submitting ? 'Signing in...' : 'Sign In'}
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    {submitting ? 'Creating Account...' : 'Create Account'}
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-sm text-ink-muted">
              {customerMode === 'login' ? (
                <>
                  New to Scribbiles?{' '}
                  <button
                    type="button"
                    onClick={() => setCustomerMode('register')}
                    className="font-semibold text-gold-600 hover:underline"
                  >
                    Create an Account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setCustomerMode('login')}
                    className="font-semibold text-gold-600 hover:underline"
                  >
                    Sign In
                  </button>
                </>
              )}
            </p>
          </>
        ) : (
          <>
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-gold-100 border border-gold-200 mx-auto flex items-center justify-center text-gold-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-xs uppercase tracking-[0.2em] text-gold-600 font-semibold block">
                SCRIBBILES Studio
              </span>
              <h1 className="font-serif text-3xl font-bold text-ink">Admin Portal</h1>
              <p className="text-xs text-ink-muted">
                Restricted to authorized Scribbiles administrators only.
              </p>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@scribbiles.in"
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Admin Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-ink hover:bg-gold-600 text-warmwhite text-sm font-medium inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                {submitting ? 'Verifying Admin...' : 'Login as Admin'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
