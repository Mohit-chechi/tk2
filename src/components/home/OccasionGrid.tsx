'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Gift, Sparkles, Coffee, Baby, HeartPulse, Utensils, Leaf, Award } from 'lucide-react';

const OCCASIONS = [
  { icon: Gift, label: 'Gift Boxes', href: '/products?tag=gifting', paramName: 'tag', paramValue: 'gifting' },
  { icon: Sparkles, label: 'Festival Season', href: '/products?tag=festival', paramName: 'tag', paramValue: 'festival' },
  { icon: Coffee, label: 'Daily Use', href: '/products?tag=daily', paramName: 'tag', paramValue: 'daily' },
  { icon: Baby, label: 'For Kids', href: '/products?tag=kids', paramName: 'tag', paramValue: 'kids' },
  { icon: HeartPulse, label: 'Health Conscious', href: '/products?tag=health', paramName: 'tag', paramValue: 'health' },
  { icon: Utensils, label: 'After Meals', href: '/products?tag=aftermeal', paramName: 'tag', paramValue: 'aftermeal' },
  { icon: Leaf, label: 'Natural Sweetener', href: '/products/jaggery-powder', isPath: '/products/jaggery-powder' },
  { icon: Award, label: 'Most Gifted', href: '/products?sort=most-loved', paramName: 'sort', paramValue: 'most-loved' },
];

export default function OccasionGrid() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <div className="occasion-grid">
      {OCCASIONS.map(o => {
        const IconComponent = o.icon;
        const isActive = o.isPath
          ? pathname === o.isPath
          : (o.paramName ? searchParams.get(o.paramName) === o.paramValue : false);

        return (
          <Link
            key={o.label}
            href={o.href}
            className={`occasion-chip${isActive ? ' active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            <div className="occasion-chip-icon" aria-hidden="true">
              <IconComponent size={24} strokeWidth={1.8} />
            </div>
            <span className="occasion-chip-label">{o.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

