import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Search } from 'lucide-react';
import api from '../../api/client';
import { formatINR, formatDate } from '../../utils/formatters';
import { resolveImageUrl, handleImgError } from '../../utils/imageUrl';
import { useToast } from '../../components/common/ToastProvider';
import DropletLoader from '../../components/common/DropletLoader';

const EMPTY_FORM = {
  name: '',
  description: '',
  category: '',
  images: [],
  price: '',
  originalPrice: '',
  discountPercentage: '',
  sku: '',
  stock: 10,
  variantType: '',
  variants: [],
  status: 'Active',
  isFeatured: false,
  isNewArrival: true,
  isBestSeller: false,
  careInstructions:
    'Keep away from direct harsh perfumes, sprays, and prolonged water immersion. Wipe gently with a soft dry microfiber cloth.',
};

export default function AdminProducts() {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [manualImgUrl, setManualImgUrl] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products', { params: { includeInactive: 'true', limit: 100 } }),
        api.get('/categories', { params: { includeInactive: 'true' } }),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?._id || '',
      sku: `SCR-${Date.now().toString().slice(-4)}`,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category?._id || p.category || '',
      images: p.images || [],
      price: p.price,
      originalPrice: p.originalPrice || '',
      discountPercentage: p.discountPercentage || '',
      sku: p.sku,
      stock: p.stock,
      variantType: p.variantType || '',
      variants: p.variants || [],
      status: p.status || 'Active',
      isFeatured: Boolean(p.isFeatured),
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      careInstructions: p.careInstructions || EMPTY_FORM.careInstructions,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    setUploading(true);
    try {
      const { data } = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, images: [...prev.images, ...(data.images || [])] }));
      addToast(`${data.images.length} image(s) uploaded.`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const addVariantRow = () => {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { label: '', priceAdjustment: 0, stock: 5 }],
    }));
  };

  const updateVariant = (idx, field, val) => {
    setForm((prev) => {
      const next = [...prev.variants];
      next[idx] = { ...next[idx], [field]: field === 'label' ? val : Number(val) };
      return { ...prev, variants: next };
    });
  };

  const removeVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.images.length) {
      addToast('Please upload or add at least one product image.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : 0,
        discountPercentage: form.discountPercentage ? Number(form.discountPercentage) : undefined,
        stock: Number(form.stock),
        variants: form.variants.filter((v) => v.label.trim()),
      };
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        addToast('Product updated! Changes are live on the storefront.');
      } else {
        await api.post('/products', payload);
        addToast('New product added to store!');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await api.delete(`/products/${id}`);
      addToast('Product deleted.');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to delete.', 'error');
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Product Management</h1>
          <p className="text-sm text-ink-muted">
            Add unlimited jewellery products, upload multiple photos, edit prices, variants & visibility.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or SKU..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-warmwhite border border-beige text-sm focus:outline-none focus:border-gold-400"
        />
      </div>

      {loading ? (
        <DropletLoader />
      ) : (
        <div className="bg-warmwhite rounded-3xl border border-beige shadow-card3d overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-cream text-xs uppercase text-ink-muted border-b border-beige">
                <tr>
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Price (₹)</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Tags</th>
                  <th className="py-3.5 px-4">Created</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige/60">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-ivory/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(p.images?.[0]?.url)}
                          alt={p.name}
                          onError={handleImgError}
                          className="w-12 h-12 rounded-xl object-cover border border-beige shrink-0"
                        />
                        <span className="font-semibold text-ink max-w-[200px] truncate">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-ink-muted">{p.category?.name}</td>
                    <td className="py-3 px-4 text-xs font-mono text-ink-muted">{p.sku}</td>
                    <td className="py-3 px-4 font-semibold text-ink">
                      {formatINR(p.price)}
                      {p.originalPrice > p.price && (
                        <span className="block text-[11px] text-ink-soft line-through">
                          {formatINR(p.originalPrice)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">{p.stock}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          p.status === 'Active'
                            ? 'bg-sage-50 text-sage-600'
                            : 'bg-beige text-ink-muted'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[11px] space-x-1">
                      {p.isFeatured && (
                        <span className="px-2 py-0.5 rounded bg-gold-100 text-gold-600">Featured</span>
                      )}
                      {p.isBestSeller && (
                        <span className="px-2 py-0.5 rounded bg-sage-50 text-sage-600">Bestseller</span>
                      )}
                      {p.isNewArrival && (
                        <span className="px-2 py-0.5 rounded bg-cream text-ink-muted">New</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-ink-soft">{formatDate(p.createdAt)}</td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-2 rounded-lg border border-beige hover:border-gold-400 text-ink"
                        title="Edit product"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p._id, p.name)}
                        className="p-2 rounded-lg border border-beige hover:border-rose-300 text-rose-600"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-warmwhite rounded-3xl border border-beige shadow-luxury max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-beige pb-4">
              <h2 className="font-serif text-3xl font-bold text-ink">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-2 rounded-full hover:bg-cream">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">
                  Product Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
                />
              </div>

              {/* Images */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-ink-muted">
                  Product Images (Upload multiple photos) *
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold cursor-pointer hover:bg-sage-100">
                    <Upload className="w-4 h-4" />
                    {uploading ? 'Uploading...' : 'Upload Images'}
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>

                  <div className="flex flex-1 min-w-[220px] gap-2">
                    <input
                      type="text"
                      value={manualImgUrl}
                      onChange={(e) => setManualImgUrl(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 px-3 py-2 rounded-xl bg-ivory border border-beige text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!manualImgUrl.trim()) return;
                        setForm((prev) => ({
                          ...prev,
                          images: [...prev.images, { url: manualImgUrl.trim(), publicId: '' }],
                        }));
                        setManualImgUrl('');
                      }}
                      className="px-3 py-2 rounded-xl border border-beige text-xs font-medium"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {form.images.map((img, i) => (
                      <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-beige">
                        <img
                          src={resolveImageUrl(img.url)}
                          alt="Product preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Price, Original Price, SKU, Stock */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
                  />
                </div>
              </div>

              {/* Variants */}
              <div className="p-4 rounded-2xl bg-ivory border border-beige space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Product Variants
                    </span>
                    <input
                      type="text"
                      value={form.variantType}
                      onChange={(e) => setForm({ ...form, variantType: e.target.value })}
                      placeholder="e.g. Ring Size / Chain Length"
                      className="px-3 py-1.5 rounded-lg bg-warmwhite border border-beige text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-xs font-semibold text-sage-600 hover:underline"
                  >
                    + Add Variant Option
                  </button>
                </div>

                {form.variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={v.label}
                      onChange={(e) => updateVariant(idx, 'label', e.target.value)}
                      placeholder="Option label (e.g. 18 inches)"
                      className="col-span-6 px-3 py-1.5 rounded-lg bg-warmwhite border border-beige text-xs"
                    />
                    <input
                      type="number"
                      value={v.priceAdjustment}
                      onChange={(e) => updateVariant(idx, 'priceAdjustment', e.target.value)}
                      placeholder="+₹ Adj"
                      className="col-span-3 px-3 py-1.5 rounded-lg bg-warmwhite border border-beige text-xs"
                    />
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                      placeholder="Stock"
                      className="col-span-2 px-3 py-1.5 rounded-lg bg-warmwhite border border-beige text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeVariant(idx)}
                      className="col-span-1 text-rose-600 text-xs font-bold"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Status & Merchandising Flags */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-ivory border border-beige text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured Product
                </label>
                <label className="flex items-center gap-2 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">
                  Care Instructions
                </label>
                <textarea
                  rows={2}
                  value={form.careInstructions}
                  onChange={(e) => setForm({ ...form, careInstructions: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-beige text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
