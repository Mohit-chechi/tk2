'use client';

import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Search, SlidersHorizontal, ChevronRight } from 'lucide-react';
import Link from 'next/link';

const SORT_OPTIONS = [
  { value: 'sortOrder',   label: 'Featured'     },
  { value: 'newest',      label: 'Newest'        },
  { value: 'price-asc',   label: 'Price: Low-High' },
  { value: 'price-desc',  label: 'Price: High-Low' },
  { value: 'most-loved',  label: 'Most Loved'   },
];

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

export default function CategoryProductsClient({ category }: { category: Category }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState('sortOrder');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('category', category.slug);
    if (sort) params.set('sort', sort);
    if (debouncedSearch) params.set('search', debouncedSearch);
    params.set('limit', '24');

    fetch(`/api/products?${params}`)
      .then(r => r.json())
      .then(data => {
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [category.slug, sort, debouncedSearch]);

  return (
    <div className="section">
      <div className="container">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)', color: 'var(--grey)' }}>
          <Link href="/" className="hover-link">Home</Link>
          <ChevronRight size={12} style={{ opacity: 0.5 }} />
          <Link href="/products" className="hover-link">Products</Link>
          <ChevronRight size={12} style={{ opacity: 0.5 }} />
          <span style={{ color: 'var(--dark)', fontWeight: 600 }}>{category.name}</span>
        </nav>

        <div style={{ marginBottom: 32 }}>
          <h1 className="section-heading" style={{ marginBottom: 8 }}>{category.name} Collection</h1>
          <p className="section-subtext" style={{ maxWidth: 600 }}>
            {category.description || 'Fresh batches made every week'}
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 32, alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--grey)' }}>
              {total > 0 ? `${total} product${total !== 1 ? 's' : ''} found` : 'No products available'}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--grey)' }} />
              <input
                className="form-input"
                placeholder="Search in category…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 36, minWidth: 200 }}
                aria-label="Search in category"
              />
            </div>

            {/* Sort */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <SlidersHorizontal size={15} style={{ color: 'var(--grey)' }} />
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="form-input"
                style={{ width: 'auto' }}
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Grid wrapped in ErrorBoundary */}
        <ErrorBoundary errorMessage="Failed to load the category products.">
          {loading ? (
            <div className="product-grid">
              {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--grey)' }}>
              <p style={{ fontSize: 'var(--text-xl)', marginBottom: 8 }}>🔍 No products found</p>
              {search && <p>Try clearing your search term.</p>}
              {search && (
                <button onClick={() => setSearch('')} className="btn btn-outline" style={{ marginTop: 16 }}>
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="product-grid">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </ErrorBoundary>
      </div>
    </div>
  );
}
