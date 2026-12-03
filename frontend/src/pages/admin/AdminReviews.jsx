import { useState, useEffect } from 'react';
import { Star, Trash2, Check, Home } from 'lucide-react';
import api from '../../api/client';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../components/common/ToastProvider';

export default function AdminReviews() {
  const { addToast } = useToast();
  const [reviews, setReviews] = useState([]);

  const load = async () => {
    const { data } = await api.get('/reviews', { params: { includeAll: 'true' } });
    setReviews(data.reviews || []);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleField = async (rev, field) => {
    await api.patch(`/reviews/${rev._id}`, { [field]: !rev[field] });
    addToast('Review updated.');
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/reviews/${id}`);
    addToast('Review deleted.');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Reviews Management</h1>
        <p className="text-sm text-ink-muted">
          Approve customer reviews and choose which reviews appear on the homepage.
        </p>
      </div>

      <div className="space-y-3">
        {reviews.map((r) => (
          <div
            key={r._id}
            className="bg-warmwhite rounded-2xl border border-beige p-5 shadow-card3d flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < r.rating ? 'fill-gold-400 text-gold-400' : 'text-beige-dark'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-semibold text-sm text-ink">{r.customerName}</span>
                <span className="text-xs text-ink-soft">({r.customerLocation})</span>
                <span className="text-xs text-ink-soft">• {formatDate(r.createdAt)}</span>
              </div>
              {r.product?.name && (
                <p className="text-xs text-sage-600 font-medium">Product: {r.product.name}</p>
              )}
              <p className="text-sm text-ink-muted">{r.comment}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => toggleField(r, 'isApproved')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${
                  r.isApproved ? 'bg-sage-50 text-sage-600' : 'bg-beige text-ink-muted'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {r.isApproved ? 'Approved' : 'Hidden'}
              </button>
              <button
                onClick={() => toggleField(r, 'isFeaturedOnHome')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${
                  r.isFeaturedOnHome ? 'bg-gold-100 text-gold-600' : 'bg-ivory border border-beige text-ink-muted'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                {r.isFeaturedOnHome ? 'On Homepage' : 'Feature'}
              </button>
              <button
                onClick={() => handleDelete(r._id)}
                className="p-2 rounded-lg border border-beige text-rose-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
