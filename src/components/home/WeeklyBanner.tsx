import Link from 'next/link';

interface WeeklyBannerProps {
  headline: string;
  subtitle: string;
}

export default function WeeklyBanner({ headline, subtitle }: WeeklyBannerProps) {
  return (
    <div className="weekly-banner">
      {/* Placeholder bg — replace with real product image */}
      <div
        className="weekly-banner-bg"
        style={{ background: 'linear-gradient(135deg, #6b4226 0%, #1a1a1a 100%)' }}
      />
      <div className="weekly-banner-content">
        <p className="weekly-banner-eyebrow">Fresh This Week</p>
        <h2 className="weekly-banner-heading display">{headline}</h2>
        <p className="weekly-banner-sub">{subtitle}</p>
        <Link href="/products" className="btn btn-white btn-lg">
          Shop Now →
        </Link>
      </div>
    </div>
  );
}
