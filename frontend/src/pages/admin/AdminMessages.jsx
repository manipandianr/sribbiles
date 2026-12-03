import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../../api/client';
import { formatDateTime } from '../../utils/formatters';
import { useToast } from '../../components/common/ToastProvider';

export default function AdminMessages() {
  const { addToast } = useToast();
  const [messages, setMessages] = useState([]);

  const load = async () => {
    const { data } = await api.get('/contact');
    setMessages(data.messages || []);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/contact/${id}`, { status });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/contact/${id}`);
    addToast('Message deleted.');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Contact Messages</h1>
        <p className="text-sm text-ink-muted">Inquiries submitted from the Contact Us page.</p>
      </div>

      {messages.length === 0 ? (
        <div className="bg-warmwhite rounded-3xl border border-beige p-10 text-center text-ink-muted text-sm">
          No customer messages yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div
              key={m._id}
              className="bg-warmwhite rounded-2xl border border-beige p-5 shadow-card3d space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-semibold text-ink">{m.name}</span>
                  <span className="text-xs text-ink-muted ml-2">
                    {m.email} • {m.mobile}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-soft">{formatDateTime(m.createdAt)}</span>
                  <select
                    value={m.status}
                    onChange={(e) => updateStatus(m._id, e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-ivory border border-beige text-xs"
                  >
                    <option value="New">New</option>
                    <option value="Read">Read</option>
                    <option value="Replied">Replied</option>
                  </select>
                  <button
                    onClick={() => remove(m._id)}
                    className="p-1.5 rounded-lg border border-beige text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-ink-muted">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
