'use client';

import { useState, useEffect, useRef } from 'react';
import ProductCard from '@/components/ProductCard';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';

interface Product {
  _id: string;
  name: string;
  slug: string;
  pricePerUnit: number;
  unitSize: number;
  unitType: 'weight' | 'piece';
  minOrderQty: number;
  orderStep: number;
  description?: string;
  imageUrl: string;
  imageUrl2?: string;
  isInStock: boolean;
  isMostLoved: boolean;
  isNewArrival: boolean;
  isLimited: boolean;
}

export default function MostLovedSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/products?mostLoved=true&limit=8')
      .then(r => r.json())
      .then(data => { setProducts(data.products || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Staggered entrance animation
  useEffect(() => {
    if (loading || !ref.current) return;
    const cards = ref.current.querySelectorAll<HTMLElement>('.product-card');
    cards.forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(16px)';
      setTimeout(() => {
        card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, i * 70);
    });
  }, [loading]);

  if (loading) {
    return (
      <div className="product-grid">
        {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <p style={{ textAlign: 'center', color: 'var(--grey)', padding: '40px 0' }}>
        Check back soon — fresh batches are being prepared!
      </p>
    );
  }

  return (
    <div ref={ref} className="product-grid">
      {products.map(p => <ProductCard key={p._id} product={p} />)}
    </div>
  );
}
