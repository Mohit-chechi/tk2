import type { Metadata } from 'next';
import './globals.css';
import SessionProvider from '@/components/SessionProvider';

export const metadata: Metadata = {
  title: {
    default: 'Talheri Kissan — Pure Organic Jaggery & Sweets',
    template: '%s | Talheri Kissan',
  },
  description: 'Handmade organic jaggery, sweets & staples — made fresh every week. No preservatives. No chemicals. Small batch, made with love.',
  keywords: ['organic jaggery', 'handmade sweets', 'khand jaggery', 'natural sweetener', 'Talheri Kissan'],
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    type: 'website',
    siteName: 'Talheri Kissan',
    title: 'Talheri Kissan — Pure Organic Jaggery & Sweets',
    description: 'Handmade organic jaggery & sweets — made fresh every week.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
