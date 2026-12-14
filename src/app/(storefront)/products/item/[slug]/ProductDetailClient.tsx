'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Check, ChevronRight, ChevronDown, MessageCircle, AlertCircle, Sprout, Sparkles, Package } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { cloudinaryUrl, calculatePrice, formatPrice } from '@/lib/utils';
import ProductCard from '@/components/ProductCard';

interface Product {
  _id: string;
  name: string;
  slug: string;
  category: {
    _id: string;
    name: string;
    slug: string;
  };
  unitType: 'weight' | 'piece';
  pricePerUnit: number;
  unitSize: number;
  minOrderQty: number;
  orderStep: number;
  description?: string;
  detailIngredients?: string;
  detailProcess?: string;
  detailStorage?: string;
  imageUrl: string;
  imageUrl2?: string;
  isInStock: boolean;
  isMostLoved: boolean;
  isNewArrival: boolean;
  isLimited: boolean;
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { addItem, openCart } = useCart();
  const [qty, setQty] = useState(product.minOrderQty);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(product.imageUrl);
  const [openSection, setOpenSection] = useState<'ingredients' | 'process' | 'storage' | null>('ingredients');

  const [showStickyBar, setShowStickyBar] = useState(false);
  const mainBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const btn = mainBtnRef.current;
    if (!btn) return;

    const observer = new IntersectionObserver(([entry]) => {
      // Show sticky bar only when main button is NOT intersecting (out of view)
      // and we have scrolled past it downwards
      setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    }, { threshold: 0 });

    observer.observe(btn);
    return () => observer.disconnect();
  }, []);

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

  // Badges
  const badges = [];
  if (isOOS) badges.push({ text: 'OUT OF STOCK', className: 'badge-grey' });
  else {
    if (product.isMostLoved) badges.push({ text: 'MOST LOVED', className: 'badge-most-loved badge-amber' });
    if (product.isNewArrival) badges.push({ text: 'NEW ARRIVAL', className: 'badge-green' });
    if (product.isLimited) badges.push({ text: 'LIMITED BATCH', className: 'badge-red' });
  }

  // Construct WhatsApp query link for product question
  const shopPhone = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX';
  const waText = encodeURIComponent(`Hello Talheri Kissan, I have a question about "${product.name}" (${product.slug}). Is it currently available?`);
  const waLink = `https://wa.me/${shopPhone}?text=${waText}`;

  return (
    <div className="section">
      <div className="container">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)', color: 'var(--grey)' }}>
          <Link href="/" className="hover-link">Home</Link>
          <ChevronRight size={12} style={{ opacity: 0.5 }} />
          <Link href="/products" className="hover-link">Products</Link>
          <ChevronRight size={12} style={{ opacity: 0.5 }} />
          <Link href={`/products/${product.category?.slug}`} className="hover-link">{product.category?.name}</Link>
          <ChevronRight size={12} style={{ opacity: 0.5 }} />
          <span style={{ color: 'var(--dark)', fontWeight: 600 }}>{product.name}</span>
        </nav>

        {/* 2-Column Product Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginBottom: 80 }} className="product-detail-grid">
          
          {/* Left Column — Image Block */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Main Image */}
            <div style={{
              width: '100%',
              aspectRatio: '1/1',
              borderRadius: 'var(--radius-card)',
              overflow: 'hidden',
              position: 'relative',
              background: 'var(--cream)',
              border: '1px solid var(--border)'
            }}>
              <Image
                src={cloudinaryUrl(activeImage, { width: 800, quality: 'auto' })}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ objectFit: 'cover', transition: 'transform 0.4s ease' }}
                className="main-detail-img"
              />
            </div>

            {/* Thumbnail Row */}
            {product.imageUrl2 && (
              <div style={{ display: 'flex', gap: 12 }}>
                {[product.imageUrl, product.imageUrl2].map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: 8,
                      overflow: 'hidden',
                      position: 'relative',
                      background: 'var(--cream)',
                      border: activeImage === img ? '2.5px solid var(--amber)' : '1px solid var(--border)',
                      cursor: 'pointer',
                      transition: 'border 0.2s ease'
                    }}
                    aria-label={`View thumbnail ${i + 1}`}
                  >
                    <Image
                      src={cloudinaryUrl(img, { width: 160, quality: 'auto' })}
                      alt={`${product.name} thumbnail`}
                      fill
                      sizes="80px"
                      style={{ objectFit: 'cover' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column — Info Block */}
          <div>
            {/* Category badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              <span className="badge badge-outline-amber" style={{ fontSize: 'var(--text-xs)', padding: '4px 12px' }}>
                {product.category?.name}
              </span>
              {badges.map((b, idx) => (
                <span key={idx} className={`badge ${b.className}`} style={{ fontSize: 'var(--text-xs)', padding: '4px 12px' }}>
                  {b.text}
                </span>
              ))}
            </div>

            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.5rem',
              fontWeight: 700,
              color: 'var(--dark)',
              marginBottom: 12,
              lineHeight: 1.15
            }}>{product.name}</h1>

            <p style={{
              fontSize: 'var(--text-xl)',
              fontWeight: 700,
              color: 'var(--amber)',
              marginBottom: 24
            }}>
              {formatPrice(product.pricePerUnit, product.unitSize, product.unitType)}
            </p>

            {product.description && (
              <p style={{
                color: 'var(--mid)',
                fontSize: 'var(--text-base)',
                lineHeight: 1.7,
                marginBottom: 32
              }}>
                {product.description}
              </p>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', marginBottom: 28 }} />

            {/* Quantity Selector & Add to Cart */}
            {isOOS ? (
              <div style={{
                background: 'var(--danger-bg)',
                color: 'var(--danger)',
                borderRadius: 'var(--radius-card)',
                padding: '16px 20px',
                fontSize: 'var(--text-sm)',
                fontWeight: 600,
                marginBottom: 32,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8
              }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>Currently Unavailable. We make our batches fresh every week. Check back soon or contact us below.</span>
              </div>
            ) : (
              <div style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--grey)' }}>
                    Select Quantity ({unit})
                  </span>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <div className="qty-input-group" style={{ padding: '6px 12px', fontSize: 'var(--text-lg)', border: '1.5px solid var(--border-mid)' }}>
                      <button
                        className="qty-btn"
                        onClick={() => handleQtyChange(-step)}
                        style={{ fontSize: 20, width: 32, height: 32 }}
                        aria-label={`Decrease quantity`}
                      >
                        −
                      </button>
                      <span className="qty-input" style={{ minWidth: 48, textAlign: 'center', fontWeight: 600 }}>{qty}</span>
                      <span className="qty-unit" style={{ color: 'var(--grey)', fontSize: 'var(--text-sm)' }}>{unit}</span>
                      <button
                        className="qty-btn"
                        onClick={() => handleQtyChange(step)}
                        style={{ fontSize: 20, width: 32, height: 32 }}
                        aria-label={`Increase quantity`}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--grey)' }}>
                      Min Order: {product.minOrderQty}{unit} (steps of {step}{unit})
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 24 }}>
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--grey)' }}>Estimated Price:</span>
                  <span style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--dark)' }}>₹{Math.round(estimatedPrice)}</span>
                </div>

                <button
                  ref={mainBtnRef}
                  onClick={handleAdd}
                  className={`btn btn-primary btn-lg btn-full ${added ? 'added' : ''}`}
                  style={{ gap: 12, padding: '16px 32px' }}
                >
                  {added ? (
                    <><Check size={18} /> Added to Cart</>
                  ) : (
                    <><ShoppingCart size={18} /> Add to Cart — ₹{Math.round(estimatedPrice)}</>
                  )}
                </button>
              </div>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', marginBottom: 24 }} />

            {/* Accordion Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
              {/* Ingredients */}
              {product.detailIngredients && (
                <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                  <button
                    onClick={() => setOpenSection(openSection === 'ingredients' ? null : 'ingredients')}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: openSection === 'ingredients' ? 'var(--cream)' : 'transparent',
                      fontWeight: 600,
                      fontSize: 'var(--text-sm)',
                      color: 'var(--dark)',
                      textAlign: 'left'
                    }}
                    aria-expanded={openSection === 'ingredients'}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Sprout size={16} style={{ color: 'var(--success)' }} /> Ingredients
                    </span>
                    <ChevronDown size={16} style={{
                      transform: openSection === 'ingredients' ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform 0.2s ease',
                      color: 'var(--grey)'
                    }} />
                  </button>
                  {openSection === 'ingredients' && (
                    <div style={{ padding: '14px 16px', fontSize: 'var(--text-sm)', color: 'var(--mid)', borderTop: '1px solid var(--border)', background: 'white', lineHeight: 1.6 }}>
                      {product.detailIngredients}
                    </div>
                  )}
                </div>
              )}

              {/* How it's made */}
              {product.detailProcess && (
                <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                  <button
                    onClick={() => setOpenSection(openSection === 'process' ? null : 'process')}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: openSection === 'process' ? 'var(--cream)' : 'transparent',
                      fontWeight: 600,
                      fontSize: 'var(--text-sm)',
                      color: 'var(--dark)',
                      textAlign: 'left'
                    }}
                    aria-expanded={openSection === 'process'}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Sparkles size={16} style={{ color: 'var(--amber)' }} /> How it is Made
                    </span>
                    <ChevronDown size={16} style={{
                      transform: openSection === 'process' ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform 0.2s ease',
                      color: 'var(--grey)'
                    }} />
                  </button>
                  {openSection === 'process' && (
                    <div style={{ padding: '14px 16px', fontSize: 'var(--text-sm)', color: 'var(--mid)', borderTop: '1px solid var(--border)', background: 'white', lineHeight: 1.6 }}>
                      {product.detailProcess}
                    </div>
                  )}
                </div>
              )}

              {/* Storage */}
              {product.detailStorage && (
                <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                  <button
                    onClick={() => setOpenSection(openSection === 'storage' ? null : 'storage')}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: openSection === 'storage' ? 'var(--cream)' : 'transparent',
                      fontWeight: 600,
                      fontSize: 'var(--text-sm)',
                      color: 'var(--dark)',
                      textAlign: 'left'
                    }}
                    aria-expanded={openSection === 'storage'}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Package size={16} style={{ color: 'var(--amber)' }} /> Storage Instructions
                    </span>
                    <ChevronDown size={16} style={{
                      transform: openSection === 'storage' ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform 0.2s ease',
                      color: 'var(--grey)'
                    }} />
                  </button>
                  {openSection === 'storage' && (
                    <div style={{ padding: '14px 16px', fontSize: 'var(--text-sm)', color: 'var(--mid)', borderTop: '1px solid var(--border)', background: 'white', lineHeight: 1.6 }}>
                      {product.detailStorage}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Enquiry */}
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-full"
              style={{ gap: 8, color: 'var(--whatsapp)', borderColor: 'var(--whatsapp)' }}
            >
              <MessageCircle size={16} /> Have questions? Ask on WhatsApp
            </a>
          </div>
        </div>

        {/* You May Also Like Section */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 700,
              marginBottom: 32,
              borderBottom: '2px solid var(--border)',
              paddingBottom: 12
            }}>You May Also Like</h2>
            
            <div className="product-grid">
              {relatedProducts.map(p => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Mobile Sticky Add to Cart Bar */}
      {!isOOS && showStickyBar && (
        <div className="mobile-sticky-bar">
          <div className="mobile-sticky-bar-inner">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left' }}>
              <span style={{ fontSize: '10px', color: 'var(--grey)', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700 }}>{product.name}</span>
              <strong style={{ color: 'var(--amber)', fontSize: 'var(--text-sm)', fontWeight: 700 }}>
                ₹{product.pricePerUnit} / {product.unitSize}{unit}
              </strong>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ height: 38, background: 'var(--cream)', border: '1px solid var(--border-mid)', borderRadius: 6, display: 'flex', alignItems: 'center', padding: '0 8px', gap: 4 }}>
                <button 
                  onClick={() => handleQtyChange(-step)} 
                  style={{ border: 'none', background: 'transparent', width: 24, height: 24, fontSize: 16, cursor: 'pointer', fontWeight: 600, color: 'var(--dark)' }}
                  aria-label="Decrease quantity"
                  type="button"
                >
                  −
                </button>
                <span style={{ minWidth: 28, textAlign: 'center', fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--dark)' }}>{qty}</span>
                <span style={{ color: 'var(--grey)', fontSize: '10px' }}>{unit}</span>
                <button 
                  onClick={() => handleQtyChange(step)} 
                  style={{ border: 'none', background: 'transparent', width: 24, height: 24, fontSize: 16, cursor: 'pointer', fontWeight: 600, color: 'var(--dark)' }}
                  aria-label="Increase quantity"
                  type="button"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAdd}
                className={`btn btn-primary ${added ? 'added' : ''}`}
                style={{ height: 38, padding: '0 16px', fontSize: 'var(--text-xs)', gap: 6, borderRadius: 6 }}
                type="button"
              >
                {added ? <Check size={14} /> : <ShoppingCart size={14} />}
                Add (₹{Math.round(estimatedPrice)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
