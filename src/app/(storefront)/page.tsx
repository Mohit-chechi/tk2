import { Suspense } from 'react';
import type { Metadata } from 'next';
import HeroSlider from '@/components/home/HeroSlider';
import CategoryCards from '@/components/home/CategoryCards';
import OccasionGrid from '@/components/home/OccasionGrid';
import MostLovedSection from '@/components/home/MostLovedSection';
import WeeklyBanner from '@/components/home/WeeklyBanner';
import TabbedProducts from '@/components/home/TabbedProducts';
import ReviewsSection from '@/components/home/ReviewsSection';
import WhatsAppStrip from '@/components/home/WhatsAppStrip';
import PromiseBadges from '@/components/home/PromiseBadges';
import FeatureStrip from '@/components/home/FeatureStrip';
import { connectDB } from '@/lib/db';
import { Settings } from '@/lib/models';

export const metadata: Metadata = {
  title: 'Talheri Kissan — Pure Organic Jaggery & Handmade Sweets',
  description: 'Shop pure organic khand jaggery, jaggery powder, barfi, ladoo and handmade sweets. Fresh every week, no preservatives, no chemicals. Order via WhatsApp.',
  openGraph: {
    title: 'Talheri Kissan — Pure Organic Jaggery & Handmade Sweets',
    description: 'Handmade organic jaggery & sweets, fresh every week.',
  },
};

export default async function HomePage() {
  // Fetch the weekly notice from DB (safe — shows defaults if DB not connected yet)
  let weeklyNotice = {
    headline: 'Khand Jaggery · Til Ladoo · Besan Barfi — Now Available',
    subtitle: "Limited batch. Order before it's gone.",
  };

  try {
    await connectDB();
    const settings = await Settings.findById('global').lean();
    if (settings?.weeklyNoticeHeadline) {
      weeklyNotice.headline = settings.weeklyNoticeHeadline as string;
    }
    if (settings?.weeklyNoticeSubtitle) {
      weeklyNotice.subtitle = settings.weeklyNoticeSubtitle as string;
    }
  } catch {
    // DB not configured yet — use defaults above
  }

  return (
    <>
      {/* 1. Hero Slider */}
      <HeroSlider />

      {/* 2. Shop by Occasion */}
      <section className="section section-cream" aria-label="Shop by occasion">
        <div className="container">
          <div className="text-center mb-xl">
            <h2 className="section-heading">Shop by Occasion</h2>
            <p className="section-subtext">Find the perfect product for every moment</p>
          </div>
          <Suspense fallback={<div className="skeleton" style={{ height: 160, borderRadius: 'var(--radius-card)' }} />}>
            <OccasionGrid />
          </Suspense>
        </div>
      </section>

      {/* 3. Category Feature Cards */}
      <section className="section" aria-label="Shop by category">
        <div className="container">
          <CategoryCards />
        </div>
      </section>

      {/* 4. Most Loved This Week */}
      <section className="section" aria-label="Most loved products">
        <div className="container">
          <div className="flex-between-baseline mb-xl">
            <h2 className="section-heading" style={{ marginBottom: 0 }}>Most Loved This Week</h2>
            <a href="/products?sort=most-loved" style={{ fontSize: 'var(--text-sm)', color: 'var(--amber-dark)', fontWeight: 600 }}>
              View All →
            </a>
          </div>
          <MostLovedSection />
        </div>
      </section>

      {/* 5. Weekly Availability Banner */}
      <WeeklyBanner headline={weeklyNotice.headline} subtitle={weeklyNotice.subtitle} />

      {/* 6. Our Products — Tabbed */}
      <section className="section" aria-label="Our products">
        <div className="container">
          <div className="text-center mb-xl">
            <h2 className="section-heading">Our Products</h2>
            <p className="section-subtext">Fresh batches made every week</p>
          </div>
          <TabbedProducts />
        </div>
      </section>

      {/* 7. Customer Reviews */}
      <section className="section section-cream" aria-label="Customer reviews">
        <div className="container">
          <div className="text-center mb-xl">
            <h2 className="section-heading">What Our Customers Say</h2>
          </div>
          <ReviewsSection />
        </div>
      </section>

      {/* 8. WhatsApp Community */}
      <WhatsAppStrip />

      {/* 9. Our Promise */}
      <section className="section section-cream overflow-hidden" aria-label="Our promise">
        <div className="container">
          <div className="promise-grid">
            {/* Left Column: Farmer photo shown clearly as it is */}
            <div className="promise-image-container">
              <img
                src="/stocks/Indian farmer walking with Cow.jpg"
                alt="Indian farmer walking with Cow"
                className="promise-image"
              />
            </div>

            {/* Right Column: Promises in green */}
            <div className="promise-content">
              <h2 className="section-heading text-left mb-lg">
                Our Promise
              </h2>
              <PromiseBadges />
            </div>
          </div>
        </div>
      </section>

      {/* 10. Feature Strip */}
      <FeatureStrip />
    </>
  );
}
