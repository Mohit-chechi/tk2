import Link from 'next/link';
import { MessageCircle, Instagram, Facebook } from 'lucide-react';

const shopWhatsApp = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX';

export default function WhatsAppStrip() {
  return (
    <section className="wa-strip" aria-label="Join our community and follow us">
      <div className="container" style={{ textAlign: 'center' }}>
        <div className="wa-strip-icon" aria-hidden="true">🔔</div>
        <h2 className="wa-strip-heading">Never Miss a Fresh Batch</h2>
        <p className="wa-strip-sub">
          Join our WhatsApp community or follow us on social media for weekly availability updates,
          new arrivals, and seasonal specials.
        </p>
        <div 
          className="social-button-group" 
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '16px',
            marginTop: '24px'
          }}
        >
          <Link
            href={`https://wa.me/${shopWhatsApp}?text=${encodeURIComponent('Hi! I want to join your WhatsApp community for weekly updates.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-lg"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <MessageCircle size={20} /> Join on WhatsApp
          </Link>
          <Link
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-instagram btn-lg"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <Instagram size={20} /> Follow on Instagram
          </Link>
          <Link
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-facebook btn-lg"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <Facebook size={20} /> Follow on Facebook
          </Link>
        </div>
      </div>
    </section>
  );
}
