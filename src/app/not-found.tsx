import Link from 'next/link';
import type { Metadata } from 'next';
import { HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Page Not Found — Talheri Kissan',
};

export default function NotFound() {
  return (
    <div style={{
      minHeight: '70vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      textAlign: 'center',
    }}>
      <div style={{ maxWidth: 480 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <HelpCircle size={64} style={{ color: 'var(--amber)' }} />
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 5vw, 40px)',
          fontWeight: 700,
          color: 'var(--dark)',
          marginBottom: 12,
        }}>
          Page Not Found
        </h1>
        <p style={{ color: 'var(--grey)', fontSize: 'var(--text-base)', marginBottom: 32, lineHeight: 1.7 }}>
          This page doesn't exist or may have moved.
          Head back to the shop and find something delicious!
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-primary">← Back to Home</Link>
          <Link href="/products" className="btn btn-outline">Browse Products</Link>
        </div>
      </div>
    </div>
  );
}
