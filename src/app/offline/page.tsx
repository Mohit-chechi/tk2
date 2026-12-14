'use client';

import Link from 'next/link';
import { WifiOff, RefreshCw, PhoneCall } from 'lucide-react';

export default function OfflinePage() {
  const shopPhone = process.env.NEXT_PUBLIC_SHOP_PHONE || '91XXXXXXXXXX';

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--cream)',
      padding: '24px',
      textAlign: 'center',
      fontFamily: 'var(--font-body)'
    }}>
      <div style={{
        maxWidth: '400px',
        padding: '32px',
        background: 'var(--white)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-md)',
        border: '1.5px solid var(--border)'
      }}>
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: 'var(--danger-bg)',
          color: 'var(--danger)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px'
        }}>
          <WifiOff size={36} />
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-2xl)',
          color: 'var(--dark)',
          marginBottom: 12,
          fontWeight: 700
        }}>
          Connection Lost
        </h1>
        
        <p style={{
          color: 'var(--grey)',
          fontSize: 'var(--text-sm)',
          lineHeight: 1.6,
          marginBottom: 24
        }}>
          You are currently offline. Please check your internet connection and try refreshing the page to browse our organic products.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', gap: 8 }}
          >
            <RefreshCw size={15} /> Try Again
          </button>
          
          <a
            href={`tel:${shopPhone}`}
            className="btn btn-outline"
            style={{ width: '100%', justifyContent: 'center', gap: 8 }}
          >
            <PhoneCall size={15} /> Call Talheri Kissan
          </a>
        </div>

        <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <Link href="/" style={{ fontSize: 'var(--text-xs)', color: 'var(--amber)', fontWeight: 600 }}>
            Go to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
