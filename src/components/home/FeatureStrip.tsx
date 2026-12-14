import { CalendarCheck, Leaf, MessageCircle, Heart } from 'lucide-react';

const FEATURES = [
  { icon: CalendarCheck, label: 'Fresh Every Week',   sub: 'Batches made on order',     color: 'var(--amber)' },
  { icon: Leaf,          label: '100% Organic',       sub: 'No artificial anything',   color: 'var(--success)' },
  { icon: MessageCircle, label: 'WhatsApp Support',   sub: 'Talk to us directly',      color: 'var(--whatsapp)' },
  { icon: Heart,         label: 'Made with Love',     sub: 'Small batch, personal care', color: 'var(--danger)' },
];

export default function FeatureStrip() {
  return (
    <div className="feature-strip">
      <div className="container">
        <div className="feature-strip-grid">
          {FEATURES.map(f => {
            const Icon = f.icon;
            return (
              <div key={f.label} className="feature-item">
                <div className="feature-item-icon" aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={24} style={{ color: f.color }} />
                </div>
                <div>
                  <div className="feature-item-label">{f.label}</div>
                  <div className="feature-item-sub">{f.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
