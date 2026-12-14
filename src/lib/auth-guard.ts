import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

/** Require any authenticated session. Returns session or 401 response. */
export async function requireAuth() {
  let session = null;
  try {
    // Attempt standard NextAuth fetch
    session = await getServerSession(authOptions);
  } catch (e) {
    console.error('[requireAuth] getServerSession failed:', e);
  }

  // Fallback for Next.js 15 App Router bug with NextAuth v4
  if (!session) {
    try {
      const headersList = await headers();
      const cookie = headersList.get('cookie') || '';
      const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
      const res = await fetch(`${appUrl}/api/auth/session`, {
        headers: { cookie },
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        if (Object.keys(data).length > 0) session = data;
      }
    } catch (err) {
      console.error('[requireAuth] fallback fetch failed:', err);
    }
  }

  if (!session?.user) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }), session: null };
  }
  return { error: null, session };
}

/** Require admin role. Returns session or 401/403 response. */
export async function requireAdmin() {
  const { session, error } = await requireAuth();
  if (error || !session) return { error, session: null };

  if ((session.user as any).role !== 'admin') {
    return {
      error: NextResponse.json({ error: 'Forbidden — Admin access required' }, { status: 403 }),
      session: null,
    };
  }
  return { error: null, session };
}
