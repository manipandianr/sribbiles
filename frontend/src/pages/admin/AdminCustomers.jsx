import { useState, useEffect } from 'react';
import api from '../../api/client';
import { formatINR, formatDate } from '../../utils/formatters';
import { useToast } from '../../components/common/ToastProvider';
import DropletLoader from '../../components/common/DropletLoader';

export default function AdminCustomers() {
  const { addToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/customers');
      setCustomers(data.customers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (c) => {
    try {
      await api.patch(`/admin/customers/${c._id}/status`, { isActive: !c.isActive });
      addToast('Customer status updated.');
      load();
    } catch {
      addToast('Failed to update customer.', 'error');
    }
  };

  if (loading) return <DropletLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Customer Management</h1>
        <p className="text-sm text-ink-muted">Registered Scribbiles customers and order summaries.</p>
      </div>

      <div className="bg-warmwhite rounded-3xl border border-beige shadow-card3d overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream text-xs uppercase text-ink-muted border-b border-beige">
            <tr>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Mobile</th>
              <th className="py-3.5 px-4">Joined</th>
              <th className="py-3.5 px-4">Orders</th>
              <th className="py-3.5 px-4">Total Spent</th>
              <th className="py-3.5 px-4">Account</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige/60">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-ink-muted">
                  No registered customers yet.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c._id}>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-ink">{c.name}</p>
                    <p className="text-xs text-ink-soft">{c.email}</p>
                  </td>
                  <td className="py-3 px-4 text-ink-muted">{c.mobile || '—'}</td>
                  <td className="py-3 px-4 text-xs text-ink-muted">{formatDate(c.createdAt)}</td>
                  <td className="py-3 px-4 font-semibold">{c.orderCount}</td>
                  <td className="py-3 px-4 font-semibold text-ink">{formatINR(c.totalSpent)}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => toggleStatus(c)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        c.isActive ? 'bg-sage-50 text-sage-600' : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
