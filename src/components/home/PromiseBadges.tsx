import { Ban, Sparkles, Leaf, Package, ShieldCheck } from 'lucide-react';

const PROMISES = [
  { 
    icon: Ban, 
    label: 'No Preservatives', 
    desc: 'Pure, clean taste with absolutely zero artificial preservatives or shelf-stabilizers added.' 
  },
  { 
    icon: Sparkles, 
    label: 'Handmade Sweets', 
    desc: 'Crafted in traditional small batches using time-honored Indian preparation techniques.' 
  },
  { 
    icon: Leaf, 
    label: 'Organic Ingredients', 
    desc: '100% natural, sourced directly from certified chemical-free and sustainable family farms.' 
  },
  { 
    icon: Package, 
    label: 'Fresh Batches Weekly', 
    desc: 'We make and ship everything fresh each week so you enjoy maximum flavor and nutrition.' 
  },
  { 
    icon: ShieldCheck, 
    label: 'No Added Chemicals', 
    desc: 'Prepared without any sulfur, refining agents, chemical clarifiers, or artificial colors.' 
  },
];

export default function PromiseBadges() {
  return (
    <div className="promise-list">
      {PROMISES.map(p => {
        const Icon = p.icon;
        return (
          <div key={p.label} className="promise-list-item">
            <div className="promise-badge-icon" aria-hidden="true">
              <Icon size={20} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="promise-badge-label">{p.label}</span>
              <p 
                style={{ 
                  color: 'var(--grey)', 
                  fontSize: 'var(--text-xs)', 
                  margin: '4px 0 0 0', 
                  lineHeight: 1.4 
                }}
              >
                {p.desc}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
