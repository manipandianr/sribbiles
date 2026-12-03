import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../api/client';
import { useSettings } from '../context/SettingsContext';
import ProductCard from '../components/common/ProductCard';
import DropletLoader from '../components/common/DropletLoader';

export default function ShopPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useSettings();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(slug || searchParams.get('category') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === 'true');
  const [featuredOnly, setFeaturedOnly] = useState(searchParams.get('featured') === 'true');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelectedCategory(slug || searchParams.get('category') || 'all');
  }, [slug, searchParams]);

  useEffect(() => {
    const qSearch = searchParams.get('search');
    if (qSearch !== null) setSearch(qSearch);
    const qSort = searchParams.get('sort');
    if (qSort) setSort(qSort);
    setFeaturedOnly(searchParams.get('featured') === 'true');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = { sort };
        if (selectedCategory && selectedCategory !== 'all') params.category = selectedCategory;
        if (search.trim()) params.search = search.trim();
        if (minPrice !== '') params.minPrice = minPrice;
        if (maxPrice !== '') params.maxPrice = maxPrice;
        if (inStockOnly) params.inStock = 'true';
        if (featuredOnly) params.featured = 'true';

        const { data } = await api.get('/products', { params });
        if (active) setProducts(data.products || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Could not load products.');
      } finally {
        if (active) setLoading(false);
      }
    };
    const t = setTimeout(fetchProducts, 180);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [selectedCategory, search, minPrice, maxPrice, sort, inStockOnly, featuredOnly]);

  const currentCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const pageTitle = currentCategoryObj ? currentCategoryObj.name : 'All Handcrafted Jewellery';
  const pageDesc =
    currentCategoryObj?.description ||
    'Explore nature-inspired droplet resin necklaces, bracelets, and rings handcrafted in Tamil Nadu.';

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory(slug || 'all');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setInStockOnly(false);
    setFeaturedOnly(false);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-warmwhite via-cream to-sage-50 border border-beige p-8 sm:p-10 mb-8 shadow-sm">
        <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
          SCRIBBILES Collection
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink mt-1">{pageTitle}</h1>
        <p className="text-sm sm:text-base text-ink-muted mt-2 max-w-2xl">{pageDesc}</p>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-warmwhite rounded-2xl border border-beige p-4 sm:p-5 mb-8 shadow-card3d space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          {/* Search */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search necklaces, bracelets, rings..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
            />
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
            >
              <option value="newest">Sort: Newest Arrivals</option>
              <option value="bestseller">Sort: Best Sellers</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {/* Availability & Reset */}
          <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-2">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-ink cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-beige text-sage-500 focus:ring-sage-400"
              />
              In Stock
            </label>
            <button
              onClick={resetFilters}
              title="Reset filters"
              className="p-2 rounded-xl border border-beige hover:bg-cream text-ink-muted hover:text-ink transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Price range row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-beige/60 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 text-ink-muted font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gold-500" />
            Price Range (₹):
          </span>
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ₹"
            className="w-24 px-3 py-1.5 rounded-lg bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
          />
          <span className="text-ink-soft">to</span>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ₹"
            className="w-24 px-3 py-1.5 rounded-lg bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
          />
          <span className="ml-auto text-xs text-ink-soft">
            Showing {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </span>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <DropletLoader />
      ) : error ? (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-8 text-center text-rose-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl bg-warmwhite border border-beige p-12 text-center space-y-3">
          <p className="font-serif text-2xl font-semibold text-ink">No matching jewellery found</p>
          <p className="text-sm text-ink-muted">
            Try clearing some filters or browsing all Scribbiles collections.
          </p>
          <button
            onClick={resetFilters}
            className="mt-2 px-6 py-2.5 rounded-full bg-sage-500 text-white text-sm font-medium hover:bg-sage-600 transition"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
