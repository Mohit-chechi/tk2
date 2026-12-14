'use client';

import { useState, useEffect, Suspense, useRef } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AlertTriangle, Eye, EyeOff, Leaf, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Script from 'next/script';

function AuthPageContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const next = searchParams.get('next') || '/';

  const [mode, setMode] = useState<'signin' | 'signup' | 'admin' | 'phone'>('signin');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  
  const [otpSent, setOtpSent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect authenticated users
  useEffect(() => {
    if (status === 'authenticated' && session) {
      const role = (session.user as any)?.role;
      if (role === 'admin') {
        router.replace('/admin/dashboard');
      } else if (mode !== 'admin') {
        router.replace(next === '/auth' ? '/' : next);
      }
    }
  }, [status, session, router, next, mode]);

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
  }, [mode, siteKey]);

  async function handleGoogleSignIn() {
    setLoading(true);
    setError('');
    await signIn('google', { callbackUrl: next });
  }

  async function handleEmailPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (mode === 'signup') {
      if (!name.trim() || name.trim().length < 2) {
        setError('Please enter your full name.');
        setLoading(false); return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        setLoading(false); return;
      }

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.toLowerCase(), password, turnstileToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        setLoading(false); return;
      }
      
      // Auto login after successful signup
      const result = await signIn('credentials', {
        email: email.toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Registration successful, but login failed. Please sign in manually.');
        setMode('signin');
        setLoading(false);
        return;
      }
    } else {
      // Sign in or Admin
      const result = await signIn('credentials', {
        email: email.toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Invalid email or password.');
        setLoading(false); return;
      }

      if (mode === 'admin') {
        const { getSession, signOut } = await import('next-auth/react');
        const sessionData = await getSession();
        if ((sessionData?.user as any)?.role !== 'admin') {
          await signOut({ redirect: false });
          setError('Access Denied: This account is not an admin.');
          setLoading(false); return;
        }
      }
    }

    setLoading(false);
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!phone || phone.length < 10) {
      setError('Please enter a valid phone number.');
      setLoading(false); return;
    }

    const res = await fetch('/api/auth/phone/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, turnstileToken }),
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      setError(data.error || 'Failed to send OTP.');
      setLoading(false); return;
    }

    setOtpSent(true);
    setMessage('OTP sent! Please check your phone.');
    setLoading(false);
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Please enter the 6-digit OTP.');
      setLoading(false); return;
    }

    const result = await signIn('phone', {
      phone,
      otp: otpCode,
      redirect: false,
    });

    if (result?.error) {
      setError('Invalid or expired OTP.');
      setLoading(false); return;
    }

    setLoading(false);
  }

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  if (status === 'loading') {
    return (
      <div className="auth-page-wrapper">
        <div style={{ textAlign: 'center', color: 'var(--grey)' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🌿</div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (status === 'authenticated' && (session?.user as any)?.role === 'admin') {
    return (
      <div className="auth-page-wrapper">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔐</div>
          <p style={{ color: 'var(--grey)' }}>Admin portal active. Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page-wrapper">
      {siteKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      
      <div className="auth-premium-card">
        <div className="auth-image-pane"></div>

        <div className="auth-form-pane">
          <div className="auth-form-card">
            
            {/* Top Tabs */}
            {(mode === 'signin' || mode === 'signup' || mode === 'admin') && (
              <div style={{ display: 'flex', gap: 6, marginBottom: 24, background: '#f0f0f0', padding: 4, borderRadius: 30 }}>
                <button
                  type="button"
                  onClick={() => { setMode('signin'); setError(''); setMessage(''); }}
                  style={{
                    flex: 1, padding: '8px 12px', borderRadius: 25, border: 'none',
                    background: mode !== 'admin' ? 'var(--white)' : 'transparent',
                    color: mode !== 'admin' ? '#1c1c1c' : 'var(--grey)',
                    fontWeight: 600, fontSize: '11px', cursor: 'pointer',
                    boxShadow: mode !== 'admin' ? 'var(--shadow-sm)' : 'none',
                    transition: 'all 0.2s'
                  }}
                >
                  👤 Customer
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('admin'); setError(''); setMessage(''); }}
                  style={{
                    flex: 1, padding: '8px 12px', borderRadius: 25, border: 'none',
                    background: mode === 'admin' ? 'var(--white)' : 'transparent',
                    color: mode === 'admin' ? '#1c1c1c' : 'var(--grey)',
                    fontWeight: 600, fontSize: '11px', cursor: 'pointer',
                    boxShadow: mode === 'admin' ? 'var(--shadow-sm)' : 'none',
                    transition: 'all 0.2s'
                  }}
                >
                  🔐 Admin
                </button>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 12 }}>
              <Leaf size={18} style={{ color: '#FF7722', fill: '#FF7722' }} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-base)', color: '#1a1a1a' }}>
                talheri kissan
              </span>
            </div>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, color: '#1a1a1a', textAlign: 'center', marginBottom: 24 }}>
              {mode === 'admin' ? 'Admin Sign in' : 
               mode === 'signup' ? 'Create your account' : 
               mode === 'phone' ? 'Login with Phone' : 'Welcome back'}
            </h2>

            {/* Error/Message Display */}
            {error && (
              <div style={{ display: 'flex', gap: 8, color: 'var(--danger)', fontSize: '13px', padding: '10px 12px', background: 'var(--danger-bg)', borderRadius: 8, marginBottom: 16 }}>
                <AlertTriangle size={14} style={{ marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}
            {message && (
              <div style={{ color: '#059669', fontSize: '13px', padding: '10px 12px', background: '#d1fae5', borderRadius: 8, marginBottom: 16, textAlign: 'center' }}>
                {message}
              </div>
            )}

            {mode === 'phone' ? (
              /* Phone Flow */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <button 
                  onClick={() => { setMode('signin'); setOtpSent(false); setError(''); }}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: 'var(--grey)', fontSize: '12px', cursor: 'pointer', marginBottom: -8 }}
                >
                  <ArrowLeft size={14} /> Back to options
                </button>
                
                {!otpSent ? (
                  <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-mid)', borderRadius: '12px', overflow: 'hidden', background: '#f9f9f9', paddingLeft: 12 }}>
                      <span style={{ color: '#555', fontWeight: 600, fontSize: '14px' }}>+91</span>
                      <input
                        className="auth-field-input"
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="Phone Number"
                        required
                        style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}
                      />
                    </div>
                    {siteKey && <div className="cf-turnstile-container" style={{ minHeight: 65, display: 'flex', justifyContent: 'center' }}></div>}
                    <button type="submit" className="btn btn-primary btn-full auth-saffron-btn" disabled={loading}>
                      {loading ? 'Sending...' : 'Send OTP'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <p style={{ textAlign: 'center', color: '#555', fontSize: '13px' }}>Enter the 6-digit code sent to your phone</p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => { otpRefs.current[index] = el; }}
                          type="text"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          style={{
                            width: 40, height: 48, textAlign: 'center', fontSize: '20px', fontWeight: 600,
                            borderRadius: '8px', border: '1px solid var(--border-mid)', background: 'var(--white)'
                          }}
                        />
                      ))}
                    </div>
                    <button type="submit" className="btn btn-primary btn-full auth-saffron-btn" disabled={loading}>
                      {loading ? 'Verifying...' : 'Verify & Login'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* Email/Password Form (Admin, Signin, Signup) */
              <form onSubmit={handleEmailPassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {mode === 'signup' && (
                  <input
                    className="auth-field-input"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Full Name"
                    required
                  />
                )}
                
                <input
                  className="auth-field-input"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email address"
                  autoComplete="email"
                  required
                />

                <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
                  <input
                    className="auth-field-input"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Password"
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

                {mode === 'signin' && (
                  <div style={{ textAlign: 'right', marginTop: -8 }}>
                    <Link href="/forgot-password" style={{ fontSize: '12px', color: '#FF7722', fontWeight: 600, textDecoration: 'none' }}>
                      Forgot password?
                    </Link>
                  </div>
                )}

                {siteKey && mode === 'signup' && (
                  <div className="cf-turnstile-container" style={{ minHeight: 65, display: 'flex', justifyContent: 'center' }}></div>
                )}

                <button type="submit" className="btn btn-primary btn-full auth-saffron-btn" disabled={loading}>
                  {loading ? 'Processing...' : (mode === 'admin' ? 'Admin Sign in' : mode === 'signup' ? 'Create Account' : 'Sign in')}
                </button>
              </form>
            )}

            {/* Alternative Methods (only for non-admin) */}
            {mode !== 'admin' && mode !== 'phone' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', margin: '24px 0' }}>
                  <div style={{ flex: 1, height: 1, background: 'var(--border-mid)' }} />
                  <span style={{ padding: '0 12px', color: 'var(--grey)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase' }}>OR</span>
                  <div style={{ flex: 1, height: 1, background: 'var(--border-mid)' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <button onClick={handleGoogleSignIn} disabled={loading} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                    width: '100%', padding: '12px', borderRadius: '12px', background: 'var(--white)',
                    border: '1px solid var(--border-mid)', cursor: 'pointer', fontWeight: 600, fontSize: '14px', color: '#333'
                  }}>
                    <svg width="20" height="20" viewBox="0 0 18 18"><path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/><path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/></svg>
                    Continue with Google
                  </button>

                  {/* Phone login hidden for now */}
                </div>

                <div style={{ marginTop: 24, textAlign: 'center', fontSize: '13px', color: '#555' }}>
                  {mode === 'signin' ? (
                    <>Don't have an account? <button onClick={() => { setMode('signup'); setError(''); }} style={{ background: 'none', border: 'none', color: '#FF7722', fontWeight: 600, cursor: 'pointer', padding: 0 }}>Create account</button></>
                  ) : (
                    <>Already have an account? <button onClick={() => { setMode('signin'); setError(''); }} style={{ background: 'none', border: 'none', color: '#FF7722', fontWeight: 600, cursor: 'pointer', padding: 0 }}>Sign in</button></>
                  )}
                </div>
              </>
            )}

            {mode !== 'admin' && (
              <p style={{ fontSize: '10px', color: 'var(--grey)', textAlign: 'center', marginTop: mode === 'phone' ? 24 : 16, lineHeight: 1.5 }}>
                By continuing you agree to Talheri Kissan's{' '}
                <Link href="/terms" className="auth-link-saffron">Terms</Link> and{' '}
                <Link href="/privacy" className="auth-link-saffron">Privacy Policy</Link>.
              </p>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="auth-page-wrapper"><div className="skeleton" style={{ width: 360, height: 400, borderRadius: 'var(--radius-card)' }} /></div>}>
      <AuthPageContent />
    </Suspense>
  );
}
