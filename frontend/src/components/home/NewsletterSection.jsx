import { useState } from 'react';
import { Send } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../common/ToastProvider';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/newsletter', { email });
      addToast(data.message);
      setEmail('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to subscribe right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
      <div className="rounded-3xl bg-gradient-to-br from-warmwhite via-cream to-sage-50 border border-gold-200 shadow-luxury p-8 sm:p-12 text-center">
        <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
          Join the Circle
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-2">
          Receive New Droplet Drops & Studio Notes
        </h2>
        <p className="text-sm sm:text-base text-ink-muted max-w-xl mx-auto mt-2">
          Be the first to discover limited-edition botanical resin releases and seasonal offers from our studio in Tamil Nadu.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-7 max-w-md mx-auto flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 px-5 py-3.5 rounded-full bg-warmwhite border border-beige focus:border-gold-400 focus:outline-none text-sm text-ink"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium shadow-sm transition disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Joining...' : 'Subscribe'}
          </button>
        </form>
      </div>
    </section>
  );
}
