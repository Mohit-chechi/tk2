import Link from 'next/link';
import Image from 'next/image';

const CARDS = [
  {
    id: 'jaggery',
    title: 'All Our Jaggery',
    href: '/products/jaggery',
    image: '/stocks/making-jaggery.jpg',
  },
  {
    id: 'sweets',
    title: 'Handmade Sweets',
    href: '/products/sweets',
    image: '/stocks/making-barfi.png',
  },
];

export default function CategoryCards() {
  return (
    <div className="category-cards-grid">
      {CARDS.map(card => (
        <Link key={card.id} href={card.href} className="category-card" aria-label={`Shop ${card.title}`}>
          <div className="category-card-img" style={{ position: 'absolute', inset: 0 }}>
            <Image
              src={card.image}
              alt={card.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
              style={{ objectFit: 'cover' }}
            />
          </div>
          <div className="category-card-overlay" style={{ background: 'transparent', justifyContent: 'flex-end', alignItems: 'flex-start', padding: '24px' }}>
            <div 
              className="glass-panel category-card-tag" 
              style={{
                padding: '16px 20px',
                borderRadius: '16px',
                width: 'fit-content',
                maxWidth: '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid rgba(255,255,255,0.7)'
              }}
            >
              <h3 className="category-card-title" style={{ margin: 0, fontSize: 'var(--text-lg)', color: 'var(--dark)', fontWeight: 700 }}>
                {card.title}
              </h3>
              <span className="category-card-link" style={{ fontSize: 'var(--text-xs)', color: 'var(--amber-dark)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', opacity: 1 }}>
                Shop Now →
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
