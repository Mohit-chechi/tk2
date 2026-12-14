import Link from 'next/link';
import type { Metadata } from 'next';
import { MapPin, Leaf, Sparkles, Coins } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import fs from 'fs';
import path from 'path';

export const metadata: Metadata = {
  title: 'Contact Us — Talheri Kissan',
  description: 'Get in touch with Talheri Kissan Food Processing in Panchkula, Haryana. Send us your queries, bulk order requests, or questions.',
};

const shopWhatsApp = process.env.NEXT_PUBLIC_SHOP_WHATSAPP || '91XXXXXXXXXX';

export default function ContactPage() {
  // Auto-copy the user's uploaded video frame to the public folder during server-side render
  const sourcePath = 'C:\\Users\\chech\\.gemini\\antigravity-ide\\brain\\bfb7d286-775d-44bc-9eb8-a9877588adcf\\media__1781808314965.jpg';
  const destPath = path.join(process.cwd(), 'public', 'contact-video-fallback.jpg');
  try {
    if (fs.existsSync(sourcePath) && !fs.existsSync(destPath)) {
      fs.copyFileSync(sourcePath, destPath);
    }
  } catch (e) {
    console.error('Failed to copy contact hero background image:', e);
  }



  return (
    <div className="contact-redesign">
      
      {/* 1. Header Banner with Background Video & Jagged Wave Bottom */}
      <div className="contact-header-banner">
        <div className="contact-hero-video-wrapper">
          <video
            className="contact-hero-video"
            autoPlay
            loop
            muted
            playsInline
            poster="/contact-video-fallback.jpg"
          >
            <source src="/stocks/video.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="contact-hero-overlay" />
        <h1 className="contact-header-title">Contact Us</h1>
        <div className="contact-breadcrumbs">
          <Link href="/">Home</Link> / <span>Contact Us</span>
        </div>
        <div className="contact-torn-divider-bottom" />
      </div>

      {/* 2. Main Columns Section (Form + Details) */}
      <div className="contact-main-section">
        <ContactForm shopWhatsApp={shopWhatsApp} />
      </div>

      {/* 3. Google Map Embed with Curved Corners & Hover Directions */}
      <div className="contact-map-section">
        <div className="contact-map-container">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3434.786523910352!2d76.90372337675128!3d30.58498867465355!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390fbe9df875cdfb%3A0xcb1b63bf0280f2d4!2sBTC%20Bhanu%20NH%207!5e0!3m2!1sen!2sin!4v1718712000000!5m2!1sen!2sin"
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Talheri Kissan Food Processing location on map"
          ></iframe>
          <div className="contact-map-overlay">
            <a
              href="https://maps.app.goo.gl/a7htTJ1HzowXUa4v6?g_st=ac"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-map-directions-btn"
            >
              <MapPin size={16} /> Get Directions
            </a>
          </div>
        </div>
      </div>

      {/* 4. Promise Badges Row (Torn Paper Top Divider) */}
      <div className="contact-promises-section">
        <div className="contact-torn-divider-top" />
        
        <div className="contact-promises-grid">
          {/* Badge 1 */}
          <div className="contact-promise-card">
            <div className="contact-promise-icon-wrapper">
              <Leaf size={24} />
            </div>
            <div className="contact-promise-text-wrapper">
              <h3 className="contact-promise-title">100% Organic Sweeteners</h3>
              <p className="contact-promise-desc">Pure sugarcane processed without any synthetic chemicals or additives.</p>
            </div>
          </div>

          {/* Badge 2 */}
          <div className="contact-promise-card">
            <div className="contact-promise-icon-wrapper">
              <Sparkles size={24} />
            </div>
            <div className="contact-promise-text-wrapper">
              <h3 className="contact-promise-title">Traditional Preparation</h3>
              <p className="contact-promise-desc">Slowly simmered in open iron kadhais and hand-rolled by local Punjabi farmers.</p>
            </div>
          </div>

          {/* Badge 3 */}
          <div className="contact-promise-card">
            <div className="contact-promise-icon-wrapper">
              <Coins size={24} />
            </div>
            <div className="contact-promise-text-wrapper">
              <h3 className="contact-promise-title">Honest Small-Batch Pricing</h3>
              <p className="contact-promise-desc">Budget-friendly costs that support farming communities directly without middlemen.</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
