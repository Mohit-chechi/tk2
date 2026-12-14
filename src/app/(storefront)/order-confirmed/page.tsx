import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Order Confirmed' };

export default async function OrderConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const orderId = id || '';

  return (
    <div className="section" style={{ 
      minHeight: '75vh', 
      display: 'flex', 
      alignItems: 'center',
      background: 'radial-gradient(circle at 50% -20%, var(--amber-pale) 0%, var(--white) 60%)' 
    }}>
      <div className="container" style={{ maxWidth: 540 }}>
        <div className="glass-panel" style={{ 
          textAlign: 'center', 
          padding: '48px 32px',
          boxShadow: '0 20px 40px rgba(196, 127, 23, 0.06)' 
        }}>
          {/* Custom SVG Animated Tick Mark */}
          <div className="success-checkmark-container">
            <svg width="80" height="80" viewBox="0 0 52 52">
              <circle className="success-checkmark-circle" cx="26" cy="26" r="25" />
              <path className="success-checkmark-check" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
            </svg>
          </div>

          <h1 className="section-heading" style={{ fontSize: '2rem', marginBottom: 8 }}>
            Order Confirmed!
          </h1>
          
          {orderId && (
            <div style={{ display: 'inline-block', margin: '8px 0 16px' }}>
              <span className="badge badge-outline-amber" style={{ fontSize: 'var(--text-sm)', padding: '6px 16px' }}>
                Order #{orderId}
              </span>
            </div>
          )}
          
          <p style={{ color: 'var(--grey)', margin: '8px 0 32px', lineHeight: 1.8, fontSize: 'var(--text-base)' }}>
            Your order has been recorded and sent to us on WhatsApp.
            We will review it and coordinate the delivery process with you shortly.
            Payment (COD or UPI) will be finalized directly during the conversation.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/account/orders" className="btn btn-outline" style={{ flex: 1, minWidth: 160 }}>
              View My Orders
            </Link>
            <Link href="/products" className="btn btn-primary" style={{ flex: 1, minWidth: 160 }}>
              Shop More →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
