'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Grid, ShoppingCart, User, Compass } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const NAV_ITEMS = [
  { icon: Home,         label: 'Home',     href: '/'         },
  { icon: Grid,         label: 'Products', href: '/products' },
  { icon: Compass,      label: 'Explore',  href: '/explore'  },
  { icon: ShoppingCart, label: 'Cart',     href: null        }, // opens drawer
  { icon: User,         label: 'Account',  href: '/account'  },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <div className="mobile-bottom-nav-inner">
        {NAV_ITEMS.map(({ icon: Icon, label, href }) => {
          const isCart = label === 'Cart';
          const isActive = href ? pathname === href : false;

          return isCart ? (
            <button
              key={label}
              className={`mobile-nav-item${isActive ? ' active' : ''}`}
              onClick={openCart}
              aria-label={`Cart, ${itemCount} item${itemCount !== 1 ? 's' : ''}`}
            >
              <Icon size={22} aria-hidden="true" />
              {itemCount > 0 && (
                <span className="mobile-nav-badge" aria-hidden="true">{itemCount}</span>
              )}
              <span>{label}</span>
            </button>
          ) : (
            <Link
              key={label}
              href={href!}
              className={`mobile-nav-item${isActive ? ' active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={22} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
