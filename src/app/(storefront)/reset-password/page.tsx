'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, Leaf, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!token) {
    return (
      <div style={{ textAlign: 'center', padding: '24px 0' }}>
        <AlertTriangle size={48} color="var(--danger)" style={{ margin: '0 auto 16px' }} />
        <h3 style={{ fontSize: 18, fontWeight: 600, color: '#1a1a1a', marginBottom: 8 }}>Invalid Request</h3>
        <p style={{ color: '#555', fontSize: 14, lineHeight: 1.5, marginBottom: 24 }}>
          This password reset link is invalid or missing the required token.
        </p>
        <Link href="/forgot-password" className="btn btn-primary btn-full auth-saffron-btn" style={{ textDecoration: 'none', display: 'block', textAlign: 'center' }}>
          Request new link
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      setLoading(false); return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false); return;
    }

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Failed to reset password. The link might be expired.');
        setLoading(false); return;
      }

      setSuccess(true);
    } catch (err) {
      setError('Network error. Please check your connection.');
    }
    
    setLoading(false);
  }

  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '24px 0' }}>
        <CheckCircle2 size={48} color="#059669" style={{ margin: '0 auto 16px' }} />
        <h3 style={{ fontSize: 18, fontWeight: 600, color: '#1a1a1a', marginBottom: 8 }}>Password Reset!</h3>
        <p style={{ color: '#555', fontSize: 14, lineHeight: 1.5, marginBottom: 24 }}>
          Your password has been successfully reset. You can now sign in with your new password.
        </p>
        <Link href="/auth" className="btn btn-primary btn-full auth-saffron-btn" style={{ textDecoration: 'none', display: 'block', textAlign: 'center' }}>
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <p style={{ textAlign: 'center', color: '#555', fontSize: '13px', marginBottom: 24, lineHeight: 1.5 }}>
        Please enter your new password below.
      </p>

      {error && (
        <div style={{ display: 'flex', gap: 8, color: 'var(--danger)', fontSize: '13px', padding: '10px 12px', background: 'var(--danger-bg)', borderRadius: 8, marginBottom: 16 }}>
          <AlertTriangle size={14} style={{ marginTop: 2, flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <input
            className="auth-field-input"
            type={showPw ? 'text' : 'password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="New password"
            minLength={8}
            required
            style={{ paddingRight: 44 }}
          />
          <button
            type="button"
            onClick={() => setShowPw(p => !p)}
            style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--grey)', cursor: 'pointer' }}
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <input
          className="auth-field-input"
          type={showPw ? 'text' : 'password'}
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          minLength={8}
          required
        />

        <button type="submit" className="btn btn-primary btn-full auth-saffron-btn" disabled={loading} style={{ marginTop: 8 }}>
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="auth-page-wrapper">
      <div className="auth-premium-card" style={{ maxWidth: 450, margin: '0 auto', gridTemplateColumns: '1fr' }}>
        <div className="auth-form-pane" style={{ borderRadius: 'var(--radius-card)' }}>
          <div className="auth-form-card">
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 12 }}>
              <Leaf size={18} style={{ color: '#FF7722', fill: '#FF7722' }} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-base)', color: '#1a1a1a' }}>
                talheri kissan
              </span>
            </div>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, color: '#1a1a1a', textAlign: 'center', marginBottom: 8 }}>
              Choose a new password
            </h2>

            <Suspense fallback={<div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--grey)' }}>Loading...</div>}>
              <ResetPasswordForm />
            </Suspense>

          </div>
        </div>
      </div>
    </div>
  );
}
