'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, ShoppingBag, Minus, Plus, Trash2, AlertTriangle, ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { cloudinaryUrl } from '@/lib/utils';
import ErrorBoundary from '@/components/ErrorBoundary';

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, estimatedTotal } = useCart();
  const drawerRef = useRef<HTMLDivElement>(null);

  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  // Focus trap and restore
  useEffect(() => {
    if (isOpen) {
      lastActiveElementRef.current = document.activeElement as HTMLElement;

      const el = drawerRef.current;
      if (!el) return;
      const focusable = el.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      first?.focus();

      const trap = (e: KeyboardEvent) => {
        if (e.key === 'Escape') { closeCart(); return; }
        if (e.key !== 'Tab') return;
        if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus();
        }
      };

      el.addEventListener('keydown', trap);
      return () => {
        el.removeEventListener('keydown', trap);
      };
    } else {
      if (lastActiveElementRef.current) {
        lastActiveElementRef.current.focus();
      }
    }
  }, [isOpen, closeCart]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const shopWhatsApp = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX';

  return (
    <>
      {/* Overlay */}
      <div
        className={`cart-overlay${isOpen ? ' open' : ''}`}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className={`cart-drawer${isOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="cart-drawer-header">
          <span className="cart-drawer-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingCart size={20} style={{ color: 'var(--amber-dark)' }} /> Your Cart {items.length > 0 && <span style={{ color: 'var(--grey)', fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)' }}>({items.length})</span>}
          </span>
          <button
            onClick={closeCart}
            className="navbar-icon-btn"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="cart-drawer-body">
          <ErrorBoundary errorMessage="Failed to load your cart. Please try reopening it.">
            {items.length === 0 ? (
              <div className="cart-empty">
                <ShoppingBag size={48} className="cart-empty-icon" aria-hidden="true" />
                <p style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--dark)' }}>Your cart is empty</p>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--grey)' }}>Add some delicious items to get started</p>
                <button onClick={closeCart} className="btn btn-primary" style={{ marginTop: 8 }}>
                  Browse Products
                </button>
              </div>
            ) : (
              items.map(item => {
                const itemTotal = (item.pricePerUnit / item.unitSize) * item.quantity;
                const unit = item.unitType === 'weight' ? 'g' : 'pcs';

                return (
                  <div key={item.productId} className="cart-item">
                    {/* Image */}
                    <div style={{ position: 'relative', width: 72, height: 72, borderRadius: 8, overflow: 'hidden', background: 'var(--cream)', flexShrink: 0 }}>
                      <Image
                        src={cloudinaryUrl(item.imageUrl, { width: 144, quality: 'auto' })}
                        alt={item.name}
                        fill
                        sizes="72px"
                        style={{ objectFit: 'cover' }}
                      />
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="cart-item-name">{item.name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--grey)', marginBottom: 8 }}>
                        ₹{item.pricePerUnit} per {item.unitSize}{unit}
                      </div>
                      {/* Qty controls */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="qty-input-group" style={{ maxWidth: 130 }}>
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(item.productId, item.quantity - (item.unitType === 'weight' ? 50 : 1))}
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="qty-input" style={{ minWidth: 40 }}>{item.quantity}</span>
                          <span className="qty-unit">{unit}</span>
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(item.productId, item.quantity + (item.unitType === 'weight' ? 50 : 1))}
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="cart-item-price">₹{Math.round(itemTotal)}</span>
                      </div>
                    </div>

                    {/* Remove */}
                    <button
                      className="cart-item-remove"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })
            )}
          </ErrorBoundary>
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-total-row">
              <span className="cart-total-label">Estimated Total</span>
              <span className="cart-total-amount">₹{Math.round(estimatedTotal)}</span>
            </div>
            <div className="cart-disclaimer">
              <AlertTriangle size={12} style={{ color: 'var(--amber-dark)', flexShrink: 0, marginTop: 2 }} />
              <span>Final price confirmed by seller on WhatsApp</span>
            </div>
            <Link
              href="/checkout"
              className="btn btn-primary btn-full"
              onClick={closeCart}
            >
              Place Order →
            </Link>
            <button
              onClick={closeCart}
              style={{ width: '100%', textAlign: 'center', marginTop: 10, fontSize: 'var(--text-sm)', color: 'var(--grey)', cursor: 'pointer' }}
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
