import { NextRequest, NextResponse } from 'next/server';
import { ResetPasswordSchema } from '@/lib/auth/validation';
import { hashPassword } from '@/lib/auth/password';
import { consumePasswordReset } from '@/lib/auth/tokens';
import { checkRateLimit } from '@/lib/auth/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    
    // Rate limit: 5 attempts per IP per 15 minutes (900s)
    const isAllowed = await checkRateLimit(`reset-password-ip:${ip}`, 'reset-password', 5, 900);
    if (!isAllowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const body = await req.json();
    const result = ResetPasswordSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ error: 'Invalid input', details: result.error.format() }, { status: 400 });
    }

    const { token, password } = result.data;

    const hashedPassword = await hashPassword(password);
    
    const success = await consumePasswordReset(token, hashedPassword);

    if (!success) {
      return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'Password has been reset successfully' }, { status: 200 });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
