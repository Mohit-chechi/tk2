'use client';

import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';

const TABS = [
  { label: 'Jaggery',       slug: 'jaggery'        },
  { label: 'Jaggery Powder',slug: 'jaggery-powder'  },
  { label: 'Sweets',        slug: 'sweets'          },
  { label: 'Flours & Staples', slug: 'flour'        },
];

export default function TabbedProducts() {
  const [activeTab, setActiveTab] = useState(TABS[0].slug);
  const [productsByTab, setProductsByTab] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (productsByTab[activeTab]) return; // already cached
    setLoading(true);
    fetch(`/api/products?category=${activeTab}&limit=8`)
      .then(r => r.json())
      .then(data => {
        setProductsByTab(prev => ({ ...prev, [activeTab]: data.products || [] }));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [activeTab]);

  const products = productsByTab[activeTab] || [];

  return (
    <div>
      {/* Tab nav */}
      <div className="tabs-nav" role="tablist" aria-label="Product categories">
        {TABS.map(tab => (
          <button
            key={tab.slug}
            role="tab"
            aria-selected={activeTab === tab.slug}
            aria-controls={`tab-panel-${tab.slug}`}
            className={`tab-btn${activeTab === tab.slug ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.slug)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab panels */}
      {TABS.map(tab => (
        <div
          key={tab.slug}
          id={`tab-panel-${tab.slug}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.slug}`}
          hidden={activeTab !== tab.slug}
        >
          {loading ? (
            <div className="product-grid">
              {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--grey)', padding: '40px 0' }}>
              Nothing available right now — check back soon!
            </p>
          ) : (
            <div className="product-grid">
              {products.map((p: any) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
