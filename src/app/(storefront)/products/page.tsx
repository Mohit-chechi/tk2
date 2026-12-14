'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Search, SlidersHorizontal } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'sortOrder',   label: 'Featured'     },
  { value: 'newest',      label: 'Newest'        },
  { value: 'price-asc',   label: 'Price: Low-High' },
  { value: 'price-desc',  label: 'Price: High-Low' },
  { value: 'most-loved',  label: 'Most Loved'   },
];

const CATEGORIES = [
  { slug: '',               label: 'All Products'   },
  { slug: 'jaggery',        label: 'Jaggery'        },
  { slug: 'jaggery-powder', label: 'Jaggery Powder' },
  { slug: 'sweets',         label: 'Sweets'         },
  { slug: 'flour',          label: 'Flours'         },
];

function ProductsList() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'sortOrder');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set('category', category);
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
  }, [category, sort, debouncedSearch]);

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: 32 }}>
          <h1 className="section-heading">Our Products</h1>
          <p className="section-subtext">
            {total > 0 ? `${total} product${total !== 1 ? 's' : ''} available` : 'Fresh batches made every week'}
          </p>
        </div>

        {/* Filter bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 32, alignItems: 'center' }}>
          {/* Category tabs */}
          <div className="tabs-nav" style={{ marginBottom: 0, flex: 1, minWidth: 300 }}>
            {CATEGORIES.map(c => (
              <button
                key={c.slug}
                className={`tab-btn${category === c.slug ? ' active' : ''}`}
                onClick={() => setCategory(c.slug)}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--grey)' }} />
            <input
              className="form-input"
              placeholder="Search products…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 36, minWidth: 200 }}
              aria-label="Search products"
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

        {/* Grid wrapped in ErrorBoundary */}
        <ErrorBoundary errorMessage="Failed to load the product list.">
          {loading ? (
            <div className="product-grid">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--grey)' }}>
              <p style={{ fontSize: 'var(--text-xl)', marginBottom: 8 }}>🔍 No products found</p>
              <p>Try a different category or clear the search.</p>
              <button onClick={() => { setSearch(''); setCategory(''); }} className="btn btn-outline" style={{ marginTop: 16 }}>
                Clear Filters
              </button>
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

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="section">
        <div className="container">
          <div className="product-grid">
            {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        </div>
      </div>
    }>
      <ProductsList />
    </Suspense>
  );
}
