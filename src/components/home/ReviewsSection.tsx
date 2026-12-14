'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Star, ShieldCheck } from 'lucide-react';

const REVIEWS = [
  {
    id: 1,
    headline: 'Exactly how jaggery should taste!',
    body: 'I have been buying jaggery for years but this khand jaggery is something else. You can taste the purity — no strange aftertaste, just pure sweetness. Will definitely order again.',
    author: 'Sunita',
    location: 'Amritsar',
    rating: 5,
    date: '2 days ago',
  },
  {
    id: 2,
    headline: 'My kids love the sweets',
    body: 'Ordered the besan barfi and til ladoo for Diwali. My whole family was impressed. So clean and fresh — nothing like the store-bought ones. This is real homemade quality.',
    author: 'Rajesh Sharma',
    location: 'Ludhiana',
    rating: 5,
    date: '1 week ago',
  },
  {
    id: 3,
    headline: 'Fresh and chemical-free — difference is clear',
    body: 'Was skeptical ordering jaggery online but the freshness is evident the moment you open the package. The wheat flour is also excellent — makes the most flavorful rotis.',
    author: 'Priya Mehta',
    location: 'Delhi',
    rating: 5,
    date: '2 weeks ago',
  },
  {
    id: 4,
    headline: 'Best jaggery powder I have found',
    body: 'The jaggery powder dissolves perfectly in milk and chai. No lumps, no artificial smell. I have switched completely from refined sugar to this. Highly recommend!',
    author: 'Gurpreet Singh',
    location: 'Chandigarh',
    rating: 5,
    date: '3 weeks ago',
  },
  {
    id: 5,
    headline: 'Packed with love and care',
    body: 'The packaging was neat and the product arrived fresh. You can tell this is a small family business that takes pride in their work. The sweets are absolutely delicious.',
    author: 'Meena Verma',
    location: 'Jalandhar',
    rating: 5,
    date: '1 month ago',
  },
  {
    id: 6,
    headline: 'Ordered for gifting — everyone loved it',
    body: 'Sent a gift hamper of sweets and jaggery to my parents in Punjab. They called immediately to say how fresh and delicious everything was. Perfect for gifting.',
    author: 'Anand Kumar',
    location: 'Bengaluru',
    rating: 5,
    date: '1 month ago',
  },
];

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" style={{ display: 'inline-block', verticalAlign: 'middle' }} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export default function ReviewsSection() {
  const [paused, setPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const cardElement = scrollRef.current.firstElementChild as HTMLElement;
    const cardWidth = cardElement ? cardElement.clientWidth + 20 : clientWidth; // card width + gap
    const scrollAmount = direction === 'left' ? -cardWidth : cardWidth;
    
    scrollRef.current.scrollBy({
      left: scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    const cardElement = scrollRef.current.firstElementChild as HTMLElement;
    const cardWidth = cardElement ? cardElement.clientWidth + 20 : clientWidth;
    const index = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.min(Math.max(index, 0), REVIEWS.length - 1));
  };

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      if (!scrollRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      
      // If we are at the end, wrap around to start
      if (scrollLeft + clientWidth >= scrollWidth - 15) {
        scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const cardElement = scrollRef.current.firstElementChild as HTMLElement;
        const cardWidth = cardElement ? cardElement.clientWidth + 20 : clientWidth;
        scrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const scrollToCard = (index: number) => {
    if (!scrollRef.current) return;
    const cardElement = scrollRef.current.firstElementChild as HTMLElement;
    const cardWidth = cardElement ? cardElement.clientWidth + 20 : 300;
    scrollRef.current.scrollTo({
      left: index * cardWidth,
      behavior: 'smooth',
    });
  };

  return (
    <div 
      className="google-reviews-container"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Top Google rating info */}
      <div className="google-reviews-header">
        <div className="google-rating-info">
          <GoogleIcon />
          <span className="google-rating-score">4.9</span>
          <div className="google-stars" aria-label="5 out of 5 stars">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={16} fill="#FBBC05" color="#FBBC05" style={{ marginRight: 2 }} />
            ))}
          </div>
          <span className="google-reviews-count">based on 148 verified Google reviews</span>
        </div>
      </div>

      {/* Carousel Wrapper */}
      <div className="reviews-carousel-wrapper">
        {/* Navigation arrows (hidden on mobile) */}
        <button 
          className="carousel-btn carousel-btn-left" 
          onClick={() => scroll('left')}
          aria-label="Previous reviews"
        >
          <ChevronLeft size={20} />
        </button>

        <button 
          className="carousel-btn carousel-btn-right" 
          onClick={() => scroll('right')}
          aria-label="Next reviews"
        >
          <ChevronRight size={20} />
        </button>

        {/* Viewport for snap scrolling */}
        <div 
          ref={scrollRef}
          className="reviews-carousel-viewport"
          onScroll={handleScroll}
        >
          {REVIEWS.map(r => (
            <article key={r.id} className="reviews-carousel-card">
              <div>
                <div className="review-card-top">
                  <div>
                    <div className="review-card-stars">
                      {[...Array(r.rating)].map((_, i) => (
                        <Star key={i} size={14} fill="#FBBC05" color="#FBBC05" />
                      ))}
                    </div>
                    <div className="review-card-verified">
                      <ShieldCheck size={12} /> Verified Google Review
                    </div>
                  </div>
                  <GoogleIcon />
                </div>
                <h3 className="review-card-title">"{r.headline}"</h3>
                <p className="review-card-text">{r.body}</p>
              </div>

              <div className="review-card-footer">
                <div>
                  <span className="review-author-name">{r.author}</span>
                  <span className="review-author-location"> — {r.location}</span>
                </div>
                <span className="review-date">{r.date}</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Dot Indicators */}
      <div className="carousel-dots" role="tablist" aria-label="Review slider controls">
        {REVIEWS.map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={activeIndex === i}
            aria-label={`Go to review ${i + 1}`}
            className={`carousel-dot${activeIndex === i ? ' active' : ''}`}
            onClick={() => scrollToCard(i)}
          />
        ))}
      </div>
    </div>
  );
}
