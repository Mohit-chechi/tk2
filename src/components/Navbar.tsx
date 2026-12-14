'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  ShoppingCart, User, MessageCircle, ChevronDown,
  Menu, X, Package, LogOut, ClipboardList, MapPin, Leaf
} from 'lucide-react';
import { useCart } from '@/context/CartContext';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Explore', href: '/explore' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const MEGA_MENU = {
  JAGGERY: [
    { label: 'Block Jaggery', href: '/products/item/block-jaggery' },
    { label: 'Khand Jaggery', href: '/products/item/khand-jaggery' },
    { label: 'Cone Jaggery', href: '/products/item/cone-jaggery' },
    { label: 'Jaggery Powder', href: '/products/jaggery-powder' },
  ],
  SWEETS: [
    { label: 'Besan Barfi', href: '/products/item/besan-barfi' },
    { label: 'Til Ladoo', href: '/products/item/til-ladoo' },
    { label: 'Coconut Barfi', href: '/products/item/coconut-barfi' },
    { label: 'All Sweets', href: '/products/sweets' },
  ],
  OTHERS: [
    { label: 'Organic Wheat Flour', href: '/products/item/wheat-atta' },
    { label: 'All Products', href: '/products' },
  ],
};

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { itemCount, openCart } = useCart();

  const [scrolled, setScrolled] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [prevCount, setPrevCount] = useState(itemCount);
  const [cartBump, setCartBump] = useState(false);

  const megaMenuRef = useRef<HTMLLIElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const shopWhatsApp = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX';

  // Scroll effect for glassmorphism
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cart badge bounce on item add
  useEffect(() => {
    if (itemCount > prevCount) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 500);
      return () => clearTimeout(t);
    }
    setPrevCount(itemCount);
  }, [itemCount]);

  // Close menus on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(e.target as Node)) {
        setMegaMenuOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileMenuOpen(false); }, [pathname]);

  const isAdmin = (session?.user as any)?.role === 'admin';

  return (
    <>
      <nav className={`navbar${scrolled ? ' scrolled' : ''}`} role="navigation" aria-label="Main navigation">
        <div className="navbar-inner">
          {/* Logo */}
          <Link href="/" className="navbar-logo" aria-label="Talheri Kissan — Home">
            <span className="navbar-logo-icon" aria-hidden="true">
              <span className="navbar-logo-icon-wrapper">
                <Leaf size={18} style={{ color: 'var(--amber-dark)', fill: 'var(--amber-dark)' }} />
              </span>
            </span>
            <div>
              <div className="navbar-logo-text">Talheri Kissan</div>
              <div className="navbar-logo-tagline">Pure · Handmade · Delivered</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <ul className="navbar-nav" role="list">
            {NAV_LINKS.map(link => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={pathname === link.href ? 'active' : ''}
                >
                  {link.label}
                </Link>
              </li>
            ))}

            {/* Products with Mega Menu */}
            <li ref={megaMenuRef} className="mega-menu-wrapper">
              <button
                onClick={() => setMegaMenuOpen(p => !p)}
                aria-expanded={megaMenuOpen}
                aria-haspopup="true"
              >
                Products <ChevronDown size={14} style={{ transition: 'transform 0.2s', transform: megaMenuOpen ? 'rotate(180deg)' : 'none' }} />
              </button>

              <div className={`mega-menu${megaMenuOpen ? ' open' : ''}`} role="menu">
                {Object.entries(MEGA_MENU).map(([col, items]) => (
                  <div key={col} className="mega-menu-col">
                    <h4>{col}</h4>
                    <ul>
                      {items.map(item => (
                        <li key={item.href}>
                          <Link href={item.href} role="menuitem" onClick={() => setMegaMenuOpen(false)}>
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="mega-menu-footer">
                  <Link href="/products" onClick={() => setMegaMenuOpen(false)}>
                    <Package size={14} /> View All Products →
                  </Link>
                </div>
              </div>
            </li>
          </ul>

          {/* Actions */}
          <div className="navbar-actions">
            {/* Account */}
            <div ref={accountRef} className="hide-mobile" style={{ position: 'relative' }}>
              <button
                className="navbar-icon-btn"
                onClick={() => setAccountMenuOpen(p => !p)}
                aria-label={session ? `Account menu for ${session.user?.name}` : 'Sign in'}
                aria-expanded={accountMenuOpen}
              >
                <User size={20} />
              </button>

              {accountMenuOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: 'var(--white)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-card)', boxShadow: 'var(--shadow-lg)',
                  minWidth: 200, padding: '8px', zIndex: 'var(--z-dropdown)',
                }}>
                  {session ? (
                    <>
                      <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                        <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--dark)' }}>
                          {session.user?.name || 'My Account'}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--grey)' }}>
                          {session.user?.email}
                        </div>
                      </div>
                      {isAdmin && (
                        <Link href="/admin/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', fontSize: 'var(--text-sm)', color: 'var(--amber)', borderRadius: 6, transition: 'background 0.15s' }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--amber-pale)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                          <Package size={14} /> Admin Panel
                        </Link>
                      )}
                      <Link href="/account/orders" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', fontSize: 'var(--text-sm)', color: 'var(--mid)', borderRadius: 6, transition: 'background 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--cream)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <ClipboardList size={14} /> My Orders
                      </Link>
                      <Link href="/account/addresses" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', fontSize: 'var(--text-sm)', color: 'var(--mid)', borderRadius: 6, transition: 'background 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--cream)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <MapPin size={14} /> Addresses
                      </Link>
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', fontSize: 'var(--text-sm)', color: 'var(--danger)', borderRadius: 6, width: '100%', transition: 'background 0.15s', marginTop: 4 }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--danger-bg)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </>
                  ) : (
                    <Link href="/auth" style={{ display: 'block', padding: '10px 12px', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--amber)', textAlign: 'center' }}>
                      Sign In / Register
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Cart */}
            <button
              className="navbar-icon-btn hide-mobile"
              onClick={openCart}
              aria-label={`Cart, ${itemCount} item${itemCount !== 1 ? 's' : ''}`}
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className={`cart-badge${cartBump ? ' bump' : ''}`} aria-live="polite">
                  {itemCount}
                </span>
              )}
            </button>

            {/* WhatsApp */}
            <Link
              href={`https://wa.me/${shopWhatsApp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="navbar-icon-btn"
              aria-label="Contact us on WhatsApp"
            >
              <MessageCircle size={20} />
            </Link>

            {/* Hamburger (mobile) */}
            <button
              className="navbar-icon-btn"
              id="hamburger"
              onClick={() => setMobileMenuOpen(p => !p)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div 
          className="animate-fade-in-up"
          style={{
            position: 'fixed', 
            inset: 0, 
            background: 'rgba(250, 245, 238, 0.98)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            zIndex: 'var(--z-modal)', 
            padding: '80px 24px 120px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}
        >
          <button
            style={{ 
              position: 'absolute', 
              top: 20, 
              right: 24,
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'var(--white)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
 
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Quick Actions Profile Header */}
            {session && (
              <div 
                className="stagger-delay-1 animate-fade-in-up"
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  background: 'var(--white)',
                  padding: '16px',
                  borderRadius: 'var(--radius-card)',
                  border: '1px solid var(--border)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--amber-pale)',
                  color: 'var(--amber-dark)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: 'var(--text-lg)'
                }}>
                  {session.user?.name ? session.user.name[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <p style={{ fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--dark)' }}>
                    {session.user?.name || 'User'}
                  </p>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--grey)' }}>
                    {session.user?.email}
                  </p>
                </div>
              </div>
            )}

            {/* Core Links */}
            <ul 
              className="stagger-delay-2 animate-fade-in-up"
              style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}
            >
              {NAV_LINKS.map(link => (
                <li key={link.href}>
                  <Link 
                    href={link.href} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      padding: '14px 16px', 
                      fontSize: 'var(--text-lg)', 
                      fontFamily: 'var(--font-display)', 
                      fontWeight: 600, 
                      color: pathname === link.href ? 'var(--amber-dark)' : 'var(--dark)', 
                      background: pathname === link.href ? 'var(--white)' : 'transparent',
                      borderRadius: '12px',
                      transition: 'all 0.2s'
                    }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span>{link.label}</span>
                    <span style={{ fontSize: '14px', opacity: 0.5 }}>→</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link 
                  href="/products" 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    padding: '14px 16px', 
                    fontSize: 'var(--text-lg)', 
                    fontFamily: 'var(--font-display)', 
                    fontWeight: 600, 
                    color: pathname === '/products' ? 'var(--amber-dark)' : 'var(--dark)', 
                    background: pathname === '/products' ? 'var(--white)' : 'transparent',
                    borderRadius: '12px',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>All Products</span>
                  <span style={{ fontSize: '14px', opacity: 0.5 }}>→</span>
                </Link>
              </li>
            </ul>

            {/* Categories Bento Grid */}
            <div className="stagger-delay-3 animate-fade-in-up" style={{ marginTop: '8px' }}>
              <p style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2, color: 'var(--grey)', marginBottom: '16px', paddingLeft: '8px' }}>
                Shop by Category
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {Object.entries(MEGA_MENU).map(([col, items]) => {
                  const href = col === 'JAGGERY' ? '/products/jaggery' : (col === 'SWEETS' ? '/products/sweets' : '/products');
                  return (
                    <Link
                      key={col}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        background: 'var(--white)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-card)',
                        padding: '16px',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        transition: 'transform 0.2s',
                        cursor: 'pointer'
                      }}
                    >
                      <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--amber-dark)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {col}
                      </p>
                      <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--dark)' }}>
                        Explore All
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Account & Session Controls Footer */}
            <div className="stagger-delay-4 animate-fade-in-up" style={{ borderTop: '1px solid var(--border)', paddingTop: '20px', marginTop: '12px' }}>
              {session ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <Link 
                    href="/account" 
                    className="btn btn-outline btn-sm" 
                    style={{ justifyContent: 'center', borderRadius: '12px' }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    My Account
                  </Link>
                  <button 
                    className="btn btn-danger btn-sm" 
                    style={{ justifyContent: 'center', borderRadius: '12px', background: 'var(--danger-bg)', color: 'var(--danger)', borderColor: 'var(--danger-bg)' }}
                    onClick={() => signOut({ callbackUrl: '/' })}
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link 
                  href="/auth" 
                  className="btn btn-primary btn-full" 
                  style={{ borderRadius: '12px' }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
