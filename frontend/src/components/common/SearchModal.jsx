import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../../api/client';
import { formatINR } from '../../utils/formatters';
import { resolveImageUrl } from '../../utils/imageUrl';

export default function SearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products', { params: { search: trimmed, limit: 6 } });
        setResults(data.products || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [query, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onClose();
    navigate(`/shop${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-ink/30 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-warmwhite rounded-3xl shadow-luxury border border-beige p-5 sm:p-6"
          >
            <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-beige pb-3">
              <Search className="w-5 h-5 text-gold-500" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search droplet necklaces, fern bracelets, gold rings..."
                className="flex-1 bg-transparent text-ink placeholder:text-ink-soft focus:outline-none text-base"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-cream text-ink-muted"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="mt-4 max-h-80 overflow-y-auto space-y-2">
              {loading && <p className="text-sm text-ink-muted py-4 text-center">Searching Scribbiles studio...</p>}
              {!loading && query.trim() && results.length === 0 && (
                <p className="text-sm text-ink-muted py-4 text-center">
                  No jewellery matched "{query}". Try searching "necklace", "emerald", or "ring".
                </p>
              )}
              {results.map((p) => (
                <button
                  key={p._id}
                  onClick={() => {
                    onClose();
                    navigate(`/product/${p.slug || p._id}`);
                  }}
                  className="w-full flex items-center gap-4 p-2.5 rounded-2xl hover:bg-cream transition text-left"
                >
                  <img
                    src={resolveImageUrl(p.images?.[0]?.url)}
                    alt={p.name}
                    className="w-14 h-14 rounded-xl object-cover border border-beige"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-lg font-semibold text-ink truncate">{p.name}</p>
                    <p className="text-xs text-sage-600">{p.category?.name}</p>
                  </div>
                  <span className="text-sm font-semibold text-ink">{formatINR(p.price)}</span>
                </button>
              ))}
            </div>

            {query.trim() && (
              <button
                onClick={handleSubmit}
                className="mt-4 w-full py-2.5 rounded-xl bg-sage-50 text-sage-600 hover:bg-sage-100 text-sm font-medium flex items-center justify-center gap-2 transition"
              >
                View all results for "{query}"
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
