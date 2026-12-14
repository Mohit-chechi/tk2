'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, Leaf, ArrowLeft, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import Script from 'next/script';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (siteKey && typeof window !== 'undefined' && (window as any).turnstile) {
      setTimeout(() => {
        const elements = document.getElementsByClassName('cf-turnstile-container');
        for (let i = 0; i < elements.length; i++) {
          if (elements[i].innerHTML === '') {
            (window as any).turnstile.render(elements[i], {
              sitekey: siteKey,
              callback: function(token: string) {
                setTurnstileToken(token);
              },
            });
          }
        }
      }, 100);
    }
  }, [siteKey]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email) {
      setError('Please enter your email address.');
      setLoading(false); return;
    }

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase(), turnstileToken }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        setLoading(false); return;
      }

      setSuccess(true);
    } catch (err) {
      setError('Network error. Please check your connection.');
    }
    
    setLoading(false);
  }

  return (
    <div className="auth-page-wrapper">
      {siteKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      
      <div className="auth-premium-card" style={{ maxWidth: 450, margin: '0 auto', gridTemplateColumns: '1fr' }}>
        <div className="auth-form-pane" style={{ borderRadius: 'var(--radius-card)' }}>
          <div className="auth-form-card">
            
            <Link href="/auth" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--grey)', fontSize: '12px', textDecoration: 'none', marginBottom: 24, transition: 'color 0.2s' }}>
              <ArrowLeft size={14} /> Back to sign in
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 12 }}>
              <Leaf size={18} style={{ color: '#FF7722', fill: '#FF7722' }} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-base)', color: '#1a1a1a' }}>
                talheri kissan
              </span>
            </div>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, color: '#1a1a1a', textAlign: 'center', marginBottom: 8 }}>
              Reset your password
            </h2>

            {success ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <CheckCircle2 size={48} color="#059669" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontSize: 18, fontWeight: 600, color: '#1a1a1a', marginBottom: 8 }}>Check your email</h3>
                <p style={{ color: '#555', fontSize: 14, lineHeight: 1.5, marginBottom: 24 }}>
                  If an account exists for <strong>{email}</strong>, we've sent instructions to reset your password.
                </p>
                <Link href="/auth" className="btn btn-primary btn-full auth-saffron-btn" style={{ textDecoration: 'none', display: 'block', textAlign: 'center' }}>
                  Return to sign in
                </Link>
              </div>
            ) : (
              <>
                <p style={{ textAlign: 'center', color: '#555', fontSize: '13px', marginBottom: 24, lineHeight: 1.5 }}>
                  Enter the email address associated with your account and we'll send you a link to reset your password.
                </p>

                {error && (
                  <div style={{ display: 'flex', gap: 8, color: 'var(--danger)', fontSize: '13px', padding: '10px 12px', background: 'var(--danger-bg)', borderRadius: 8, marginBottom: 16 }}>
                    <AlertTriangle size={14} style={{ marginTop: 2 }} />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <input
                    className="auth-field-input"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Email address"
                    autoComplete="email"
                    required
                  />

                  {siteKey && (
                    <div className="cf-turnstile-container" style={{ minHeight: 65, display: 'flex', justifyContent: 'center' }}></div>
                  )}

                  <button type="submit" className="btn btn-primary btn-full auth-saffron-btn" disabled={loading}>
                    {loading ? 'Sending link...' : 'Send Reset Link'}
                  </button>
                </form>
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
