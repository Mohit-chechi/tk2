'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';

export default function FloatingWhatsApp() {
  const shopWhatsApp = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX';

  return (
    <Link
      href={`https://wa.me/${shopWhatsApp}?text=${encodeURIComponent('Hi! I have a question about your products.')}`}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-float"
      aria-label="Chat with us on WhatsApp"
      title="Chat on WhatsApp"
    >
      <MessageCircle size={26} fill="white" />
    </Link>
  );
}
