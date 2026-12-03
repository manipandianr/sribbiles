import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import api from '../../api/client';
import { resolveImageUrl } from '../../utils/imageUrl';
import { useToast } from '../../components/common/ToastProvider';
import DropletLoader from '../../components/common/DropletLoader';

export default function AdminPricingStock() {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edits, setEdits] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products', { params: { includeInactive: 'true', limit: 100 } });
      const list = data.products || [];
      setProducts(list);
      const map = {};
      list.forEach((p) => {
        map[p._id] = {
          price: p.price,
          originalPrice: p.originalPrice || 0,
          stock: p.stock,
          status: p.status,
          isFeatured: p.isFeatured,
          isBestSeller: p.isBestSeller,
          isNewArrival: p.isNewArrival,
        };
      });
      setEdits(map);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateField = (id, key, value) => {
    setEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id], [key]: value },
    }));
  };

  const saveRow = async (id) => {
    try {
      const row = edits[id];
      const { data } = await api.patch(`/products/${id}/quick`, {
        price: Number(row.price),
        originalPrice: Number(row.originalPrice || 0),
        stock: Number(row.stock),
        status: row.status,
        isFeatured: row.isFeatured,
        isBestSeller: row.isBestSeller,
        isNewArrival: row.isNewArrival,
      });
      setProducts((prev) => prev.map((p) => (p._id === id ? data.product : p)));
      addToast('Price & stock updated live on storefront!');
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  if (loading) return <DropletLoader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
          Quick Price & Stock Manager
        </h1>
        <p className="text-sm text-ink-muted">
          Adjust selling prices, MRP/original prices, stock quantities, and visibility instantly.
        </p>
      </div>

      <div className="bg-warmwhite rounded-3xl border border-beige shadow-card3d overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream text-xs uppercase text-ink-muted border-b border-beige">
            <tr>
              <th className="py-3.5 px-4">Product</th>
              <th className="py-3.5 px-4">Price (₹)</th>
              <th className="py-3.5 px-4">Original (₹)</th>
              <th className="py-3.5 px-4">Stock</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Flags</th>
              <th className="py-3.5 px-4 text-right">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige/60">
            {products.map((p) => {
              const e = edits[p._id] || {};
              return (
                <tr key={p._id}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveImageUrl(p.images?.[0]?.url)}
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover border border-beige"
                      />
                      <div>
                        <p className="font-semibold text-ink">{p.name}</p>
                        <p className="text-[11px] text-ink-soft">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      min="0"
                      value={e.price ?? ''}
                      onChange={(ev) => updateField(p._id, 'price', ev.target.value)}
                      className="w-24 px-2.5 py-1.5 rounded-lg bg-ivory border border-beige text-sm"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      min="0"
                      value={e.originalPrice ?? ''}
                      onChange={(ev) => updateField(p._id, 'originalPrice', ev.target.value)}
                      className="w-24 px-2.5 py-1.5 rounded-lg bg-ivory border border-beige text-sm"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      min="0"
                      value={e.stock ?? 0}
                      onChange={(ev) => updateField(p._id, 'stock', ev.target.value)}
                      className="w-20 px-2.5 py-1.5 rounded-lg bg-ivory border border-beige text-sm"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={e.status || 'Active'}
                      onChange={(ev) => updateField(p._id, 'status', ev.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-ivory border border-beige text-xs"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-xs space-x-3 whitespace-nowrap">
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={Boolean(e.isFeatured)}
                        onChange={(ev) => updateField(p._id, 'isFeatured', ev.target.checked)}
                      />
                      Feat
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={Boolean(e.isBestSeller)}
                        onChange={(ev) => updateField(p._id, 'isBestSeller', ev.target.checked)}
                      />
                      Best
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={Boolean(e.isNewArrival)}
                        onChange={(ev) => updateField(p._id, 'isNewArrival', ev.target.checked)}
                      />
                      New
                    </label>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => saveRow(p._id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-medium"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
