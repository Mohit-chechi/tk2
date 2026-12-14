'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    bg: 'linear-gradient(135deg, #3d2b1f 0%, #6b4226 100%)',
    desktopImage: '/hero-photos/Khaand.png',
    mobileImage: '/hero-photos/Khaand.png',
    tagline: 'Made like it was always meant to be',
    heading: 'Pure Khand\nJaggery',
    cta: 'Shop Jaggery',
    href: '/products/jaggery',
  },
  {
    id: 2,
    bg: 'linear-gradient(135deg, #4a3520 0%, #8b6914 100%)',
    desktopImage: '/hero-photos/Artisian Jaggery Powder.jpeg',
    mobileImage: '/hero-photos/Artisian Jaggery Powder.jpeg',
    tagline: 'Every grain, naturally sweet',
    heading: 'Artisan Jaggery\nPowder',
    cta: 'Shop Powder',
    href: '/products/jaggery-powder',
  },
  {
    id: 3,
    bg: 'linear-gradient(135deg, #1a3a2e 0%, #2d6a4f 100%)',
    desktopImage: '/hero-photos/Sweets.png',
    mobileImage: '/hero-photos/Sweets.png',
    tagline: 'Handmade sweets. No shortcuts.',
    heading: 'Sweets Made\nFresh This Week',
    cta: 'Shop Sweets',
    href: '/products/sweets',
  },
  {
    id: 4,
    bg: 'linear-gradient(135deg, #2c3e1a 0%, #4a6741 100%)',
    desktopImage: '/hero-photos/Wheat Flour.jpg',
    mobileImage: '/hero-photos/Wheat Flour.jpg',
    tagline: 'From the farm, to your kitchen',
    heading: 'Organic\nWheat Flour',
    cta: 'Shop Staples',
    href: '/products/flour',
  },
];

const INTERVAL = 5000;

export default function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setActive(a => (a + 1) % SLIDES.length), []);
  const prev = useCallback(() => setActive(a => (a - 1 + SLIDES.length) % SLIDES.length), []);
  const goTo = useCallback((i: number) => setActive(i), []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(next, INTERVAL);
    return () => clearInterval(timer);
  }, [next, paused]);

  return (
    <div
      className="hero-slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="region"
      aria-label="Featured products carousel"
      aria-roledescription="carousel"
    >
      {SLIDES.map((slide, i) => (
        <div
          key={slide.id}
          className={`hero-slide${i === active ? ' active' : ''}`}
          aria-hidden={i !== active}
          aria-roledescription="slide"
          aria-label={`Slide ${i + 1} of ${SLIDES.length}: ${slide.heading.replace('\n', ' ')}`}
        >
          {/* Background — responsive CSS background image swap */}
          <div
            className="hero-slide-bg"
            style={{
              '--desktop-bg': `url('${slide.desktopImage}')`,
              '--mobile-bg': `url('${slide.mobileImage}')`
            } as React.CSSProperties}
            role="img"
            aria-label={slide.heading.replace('\n', ' ')}
          />

          {/* Gradient overlay */}
          <div className="hero-slide-overlay" aria-hidden="true" />

          {/* Content */}
          {i === active && (
            <div className="hero-slide-content">
              <p className="hero-slide-tagline">{slide.tagline}</p>
              <h1 className="hero-slide-heading display" style={{ whiteSpace: 'pre-line' }}>
                {slide.heading}
              </h1>
              <div className="hero-slide-cta">
                <Link href={slide.href} className="btn btn-primary btn-lg">
                  {slide.cta} →
                </Link>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Progress bar indicators */}
      <div className="hero-indicators" role="tablist" aria-label="Slide indicators">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            className={`hero-indicator${i === active ? ' active' : ''}`}
            role="tab"
            aria-selected={i === active}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => goTo(i)}
          >
            <div className="hero-indicator-fill" />
          </button>
        ))}
      </div>

      {/* Arrows */}
      <button className="hero-arrow hero-arrow-prev" onClick={prev} aria-label="Previous slide">
        <ChevronLeft size={22} />
      </button>
      <button className="hero-arrow hero-arrow-next" onClick={next} aria-label="Next slide">
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
