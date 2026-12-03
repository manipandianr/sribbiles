import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Upload } from 'lucide-react';
import api from '../../api/client';
import { resolveImageUrl } from '../../utils/imageUrl';
import { useToast } from '../../components/common/ToastProvider';
import { useSettings } from '../../context/SettingsContext';

export default function AdminCategories() {
  const { addToast } = useToast();
  const { refreshCategories } = useSettings();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
    displayOrder: 0,
    isActive: true,
  });
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    const { data } = await api.get('/categories', { params: { includeInactive: 'true' } });
    setCategories(data.categories || []);
  };

  useEffect(() => {
    load();
  }, []);

  const uploadImg = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('images', file);
    const { data } = await api.post('/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (data.images?.[0]?.url) {
      setForm((prev) => ({ ...prev, image: data.images[0].url }));
      addToast('Category image uploaded.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        addToast('Category updated.');
      } else {
        await api.post('/categories', form);
        addToast('Category created.');
      }
      setEditingId(null);
      setForm({ name: '', slug: '', description: '', image: '', displayOrder: 0, isActive: true });
      await load();
      await refreshCategories();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error saving category.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      addToast('Category deleted.');
      await load();
      await refreshCategories();
    } catch (err) {
      addToast(err.response?.data?.message || 'Cannot delete category.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Category Management</h1>
        <p className="text-sm text-ink-muted">Organize your resin jewellery collections.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d space-y-4 h-fit"
        >
          <h2 className="font-serif text-2xl font-bold text-ink">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">Category Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">URL Slug</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated if blank"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload Cover
              <input type="file" accept="image/*" onChange={uploadImg} className="hidden" />
            </label>
            {form.image && (
              <img
                src={resolveImageUrl(form.image)}
                alt="Preview"
                className="w-12 h-12 rounded-xl object-cover border border-beige"
              />
            )}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active on storefront
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    name: '',
                    slug: '',
                    description: '',
                    image: '',
                    displayOrder: 0,
                    isActive: true,
                  });
                }}
                className="px-4 py-2.5 rounded-full border border-beige text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-warmwhite rounded-2xl border border-beige p-4 shadow-card3d flex gap-4 items-center"
            >
              <img
                src={resolveImageUrl(cat.image)}
                alt={cat.name}
                className="w-20 h-20 rounded-xl object-cover border border-beige shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-serif text-xl font-bold text-ink truncate">{cat.name}</h3>
                <p className="text-xs text-ink-soft">/{cat.slug}</p>
                <span
                  className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    cat.isActive ? 'bg-sage-50 text-sage-600' : 'bg-beige text-ink-muted'
                  }`}
                >
                  {cat.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => {
                    setEditingId(cat._id);
                    setForm({
                      name: cat.name,
                      slug: cat.slug,
                      description: cat.description || '',
                      image: cat.image || '',
                      displayOrder: cat.displayOrder || 0,
                      isActive: cat.isActive,
                    });
                  }}
                  className="p-2 rounded-lg border border-beige hover:border-gold-400"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(cat._id)}
                  className="p-2 rounded-lg border border-beige hover:border-rose-300 text-rose-600"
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
