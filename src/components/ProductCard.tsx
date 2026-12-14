'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { cloudinaryUrl, calculatePrice, formatPrice } from '@/lib/utils';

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

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, openCart } = useCart();
  const [qty, setQty] = useState(product.minOrderQty);
  const [added, setAdded] = useState(false);

  const isOOS = !product.isInStock;
  const unit = product.unitType === 'weight' ? 'g' : 'pcs';
  const step = product.orderStep || (product.unitType === 'weight' ? 50 : 1);
  const estimatedPrice = calculatePrice(product.pricePerUnit, product.unitSize, qty);

  function handleQtyChange(delta: number) {
    setQty(q => Math.max(product.minOrderQty, q + delta));
  }

  function handleAdd() {
    if (isOOS) return;
    addItem({
      productId: product._id,
      name: product.name,
      imageUrl: product.imageUrl,
      unitType: product.unitType,
      unitSize: product.unitSize,
      pricePerUnit: product.pricePerUnit,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
    openCart();
  }

  // Badge priority
  const badge = isOOS ? 'OOS'
    : product.isMostLoved ? 'MOST LOVED'
    : product.isNewArrival ? 'NEW'
    : product.isLimited ? 'LIMITED'
    : null;

  const badgeClass = isOOS ? 'badge badge-grey'
    : product.isMostLoved ? 'badge badge-most-loved badge-amber'
    : product.isNewArrival ? 'badge badge-green'
    : product.isLimited ? 'badge badge-red'
    : '';

  return (
    <article className={`product-card premium-hover${isOOS ? ' out-of-stock' : ''}`}>
      {/* Image */}
      <Link href={`/products/item/${product.slug}`} tabIndex={isOOS ? -1 : 0}>
        <div className="product-card-image-wrapper">
          <Image
            src={cloudinaryUrl(product.imageUrl, { width: 400, quality: 'auto' })}
            alt={`${product.name} — organic product photo`}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="product-card-img primary"
            loading="lazy"
          />
          {product.imageUrl2 && (
            <Image
              src={cloudinaryUrl(product.imageUrl2, { width: 400, quality: 'auto' })}
              alt={`${product.name} — alternate view`}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="product-card-img secondary"
              loading="lazy"
            />
          )}
          {badge && (
            <div className="product-card-badge">
              <span className={badgeClass}>{badge}</span>
            </div>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="product-card-body">
        <Link href={`/products/item/${product.slug}`}>
          <h3 className="product-card-name">{product.name}</h3>
        </Link>
        <p className="product-card-price">{formatPrice(product.pricePerUnit, product.unitSize, product.unitType)}</p>
        {product.description && (
          <p className="product-card-desc">{product.description}</p>
        )}
      </div>

      {/* Footer — qty + add */}
      <div className="product-card-footer">
        {isOOS ? (
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--grey-text)', fontWeight: 500 }}>
            Out of Stock
          </span>
        ) : (
          <>
            <div className="qty-input-group">
              <button
                className="qty-btn"
                onClick={() => handleQtyChange(-step)}
                aria-label={`Decrease quantity of ${product.name}`}
              >
                −
              </button>
              <span className="qty-input">{qty}</span>
              <span className="qty-unit">{unit}</span>
              <button
                className="qty-btn"
                onClick={() => handleQtyChange(step)}
                aria-label={`Increase quantity of ${product.name}`}
              >
                +
              </button>
            </div>
            <button
              className={`add-to-cart-btn${added ? ' added' : ''}`}
              onClick={handleAdd}
              aria-label={`Add ${qty}${unit} of ${product.name} to cart — ₹${Math.round(estimatedPrice)}`}
            >
              {added ? <><Check size={13} /> Added</> : <><ShoppingCart size={13} /> Add</>}
            </button>
          </>
        )}
      </div>
    </article>
  );
}
