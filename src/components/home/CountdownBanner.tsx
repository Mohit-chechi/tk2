'use client';

import { useState, useEffect } from 'react';
import { Flame, Sparkles } from 'lucide-react';

export default function CountdownBanner() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    function calculateTimeLeft() {
      const now = new Date();
      const nextFriday = new Date();

      // Friday is day index 5. Calculate days until next Friday.
      const daysUntilFriday = (5 - now.getDay() + 7) % 7;
      nextFriday.setDate(now.getDate() + daysUntilFriday);
      nextFriday.setHours(16, 0, 0, 0); // 4:00 PM

      // If it is already past Friday 4 PM, count down to next Friday
      if (nextFriday.getTime() <= now.getTime()) {
        nextFriday.setDate(nextFriday.getDate() + 7);
      }

      const diff = nextFriday.getTime() - now.getTime();

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);

      setTimeLeft({ days: d, hours: h, minutes: m, seconds: s });
    }

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted) return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, var(--green) 0%, #1b5e20 100%)',
      color: '#fff',
      padding: '14px 20px',
      borderRadius: '16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '12px',
      margin: '24px 0',
      boxShadow: '0 8px 24px rgba(46, 125, 50, 0.15)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative leaf glows */}
      <div style={{
        position: 'absolute', right: '-20px', top: '-20px', width: '100px', height: '100px',
        background: 'rgba(255,255,255,0.06)', borderRadius: '50%', filter: 'blur(30px)'
      }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', zIndex: 2 }}>
        <div style={{
          background: 'rgba(255,255,255,0.15)',
          padding: '8px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'pulse 2s infinite'
        }}>
          <Flame size={18} style={{ color: '#ffb300' }} />
        </div>
        <div>
          <h4 style={{ margin: 0, fontSize: 'var(--text-sm)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Next Fresh Batch Cooks Soon
          </h4>
          <p style={{ margin: '2px 0 0', fontSize: 'var(--text-xs)', opacity: 0.85 }}>
            Handmade organic sweets and jaggery. Pre-order now to secure yours!
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', zIndex: 2 }}>
        {[
          { label: 'd', val: timeLeft.days },
          { label: 'h', val: timeLeft.hours },
          { label: 'm', val: timeLeft.minutes },
          { label: 's', val: timeLeft.seconds },
        ].map((unit, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
            <span style={{
              background: 'rgba(255,255,255,0.12)',
              color: '#fff',
              fontSize: 'var(--text-base)',
              fontWeight: 800,
              padding: '6px 8px',
              borderRadius: '8px',
              minWidth: '24px',
              textAlign: 'center',
              display: 'inline-block'
            }}>
              {String(unit.val).padStart(2, '0')}
            </span>
            <span style={{ fontSize: '10px', fontWeight: 700, opacity: 0.75, textTransform: 'uppercase' }}>
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
