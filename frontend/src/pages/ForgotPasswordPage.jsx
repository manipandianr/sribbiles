import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useToast } from '../components/common/ToastProvider';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const requestCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      addToast(data.message);
      if (data.resetCode) setDevCodeHint(data.resetCode);
      setStep(2);
    } catch (err) {
      addToast(err.response?.data?.message || 'Error requesting reset code.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { email, resetCode, newPassword });
      addToast(data.message);
      navigate('/login');
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to reset password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-warmwhite rounded-3xl border border-beige p-8 shadow-luxury space-y-6">
        <div className="text-center">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Reset Password</h1>
          <p className="text-sm text-ink-muted mt-1">
            {step === 1
              ? 'Enter your email address to generate a password reset code.'
              : 'Enter the reset code and choose a new password.'}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={requestCode} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige text-sm focus:outline-none focus:border-gold-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium transition"
            >
              {loading ? 'Sending...' : 'Request Reset Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={resetPassword} className="space-y-4">
            {devCodeHint && (
              <div className="p-3 rounded-xl bg-sage-50 border border-sage-200 text-xs text-sage-600">
                Development Reset Code: <strong>{devCodeHint}</strong>
              </div>
            )}
            <input
              type="text"
              required
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              placeholder="Reset Code"
              className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige text-sm uppercase focus:outline-none focus:border-gold-400"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password (min 6 chars)"
              className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige text-sm focus:outline-none focus:border-gold-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium transition"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <p className="text-center text-sm">
          <Link to="/login" className="text-sage-600 hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
