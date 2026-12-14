import Link from 'next/link';
import { MessageCircle, Instagram, Facebook, Leaf, Heart } from 'lucide-react';

const shopWhatsApp = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX';

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div>
            <div className="footer-brand-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Leaf size={16} style={{ color: 'var(--amber)' }} /> Talheri Kissan
            </div>
            <div className="footer-brand-tagline">"Pure. Handmade. Delivered."</div>
            <div className="footer-brand-meta">
              <p>Talheri Village, Punjab, India</p>
              <p style={{ marginTop: 8 }}>
                <Link href={`https://wa.me/${shopWhatsApp}`} target="_blank" rel="noopener noreferrer"
                  style={{ color: '#4ade80', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MessageCircle size={14} /> WhatsApp Us
                </Link>
              </p>
            </div>
          </div>

          {/* Shop */}
          <div className="footer-col">
            <h3 className="footer-col-title">Shop</h3>
            <ul>
              <li><Link href="/products/jaggery">All Jaggery</Link></li>
              <li><Link href="/products/jaggery-powder">Jaggery Powder</Link></li>
              <li><Link href="/products/sweets">Handmade Sweets</Link></li>
              <li><Link href="/products/flour">Flours & Staples</Link></li>
              <li><Link href="/products">All Products</Link></li>
            </ul>
          </div>

          {/* Information */}
          <div className="footer-col">
            <h3 className="footer-col-title">Information</h3>
            <ul>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/how-to-order">How to Order</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms of Use</Link></li>
              <li><Link href="/refund-policy">Refund Policy</Link></li>
              <li><Link href="/shipping-policy">Shipping Policy</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Connect */}
          <div className="footer-col">
            <h3 className="footer-col-title">Connect</h3>
            <ul>
              <li>
                <Link href={`https://wa.me/${shopWhatsApp}`} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MessageCircle size={14} /> WhatsApp Community
                </Link>
              </li>
              <li>
                <Link href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Instagram size={14} /> Instagram
                </Link>
              </li>
              <li>
                <Link href="https://facebook.com" target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Facebook size={14} /> Facebook
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Talheri Kissan Food Processing. All rights reserved.</span>
          <span>Made with <Heart size={14} style={{ display: 'inline', color: 'var(--danger)', verticalAlign: 'middle' }} /> for small farmers</span>
        </div>
      </div>
    </footer>
  );
}
