import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../components/common/ToastProvider';

export default function AdminCoupons() {
  const { addToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 0,
    maxDiscountAmount: 0,
    expiresAt: '',
    isActive: true,
  });

  const load = async () => {
    const { data } = await api.get('/coupons');
    setCoupons(data.coupons || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount || 0),
        maxDiscountAmount: Number(form.maxDiscountAmount || 0),
        expiresAt: form.expiresAt || null,
      });
      addToast('Coupon created!');
      setForm({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 0,
        maxDiscountAmount: 0,
        expiresAt: '',
        isActive: true,
      });
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error creating coupon.', 'error');
    }
  };

  const toggleActive = async (c) => {
    await api.put(`/coupons/${c._id}`, { isActive: !c.isActive });
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/coupons/${id}`);
    addToast('Coupon deleted.');
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Coupon Management</h1>
        <p className="text-sm text-ink-muted">Create promotional discount codes for customers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d space-y-3.5 h-fit"
        >
          <h2 className="font-serif text-2xl font-bold text-ink">New Coupon</h2>
          <input
            type="text"
            required
            placeholder="Code (e.g. FESTIVE15)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm uppercase"
          />
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              className="px-3 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
            <input
              type="number"
              required
              min="1"
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
              placeholder="Value"
              className="px-3 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-ink-muted">Min Order (₹)</label>
              <input
                type="number"
                min="0"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-beige text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-ink-muted">Max Discount (₹)</label>
              <input
                type="number"
                min="0"
                value={form.maxDiscountAmount}
                onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-ivory border border-beige text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] text-ink-muted">Expiry Date (Optional)</label>
            <input
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Create Coupon
          </button>
        </form>

        <div className="lg:col-span-8 space-y-3">
          {coupons.map((c) => (
            <div
              key={c._id}
              className="bg-warmwhite rounded-2xl border border-beige p-5 shadow-card3d flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-lg text-ink">{c.code}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-600 text-xs font-semibold">
                    {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-0.5">
                  {c.description || 'Promotional coupon'} • Min ₹{c.minOrderAmount} • Used {c.usedCount}x
                  {c.expiresAt ? ` • Expires ${formatDate(c.expiresAt)}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleActive(c)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                    c.isActive ? 'bg-sage-50 text-sage-600' : 'bg-beige text-ink-muted'
                  }`}
                >
                  {c.isActive ? 'Active' : 'Disabled'}
                </button>
                <button
                  onClick={() => handleDelete(c._id)}
                  className="p-2 rounded-lg border border-beige text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
