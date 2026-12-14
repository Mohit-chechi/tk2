'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';

const TICKER_TEXT =
  '🌿 100% Organic · Handmade Fresh Every Week · Order via WhatsApp · Small Batch Made with Love · No Preservatives · No Chemicals · Pure Khand Jaggery Available Now';

export default function AnnouncementBar() {
  const shopWhatsApp = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX';

  return (
    <div className="announcement-bar" role="banner" aria-label="Store announcements">
      <div className="announcement-ticker-wrapper">
        {/* Double the text so it loops seamlessly */}
        <div className="announcement-ticker" aria-live="polite">
          <span>{TICKER_TEXT}</span>
          <span aria-hidden="true">{TICKER_TEXT}</span>
          <span aria-hidden="true">{TICKER_TEXT}</span>
        </div>
      </div>

      <Link
        href={`https://wa.me/${shopWhatsApp}`}
        target="_blank"
        rel="noopener noreferrer"
        className="announcement-wa-link"
        aria-label="Contact us on WhatsApp"
      >
        <MessageCircle size={14} />
        <span className="hide-mobile">WhatsApp</span>
      </Link>
    </div>
  );
}
