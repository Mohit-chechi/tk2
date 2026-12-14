'use client';

import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import AnnouncementBar from '@/components/AnnouncementBar';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import MobileBottomNav from '@/components/MobileBottomNav';
import { CartProvider } from '@/context/CartContext';

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  // If admin visits any storefront page (except /auth), redirect to admin dashboard
  useEffect(() => {
    if (
      status === 'authenticated' &&
      (session?.user as any)?.role === 'admin' &&
      pathname !== '/auth'
    ) {
      router.replace('/admin/dashboard');
    }
  }, [status, session, pathname, router]);

  return (
    <CartProvider>
      <AnnouncementBar />
      <Navbar />
      <main id="main-content" className="page-enter">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
      <MobileBottomNav />
    </CartProvider>
  );
}
