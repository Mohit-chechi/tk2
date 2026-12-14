import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { ForgotPasswordSchema } from '@/lib/auth/validation';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { verifyTurnstile } from '@/lib/auth/turnstile';
import { createPasswordReset } from '@/lib/auth/tokens';
import { sendPasswordResetEmail } from '@/lib/auth/email';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    
    // Rate limit: 3 per IP per 30 minutes (1800s)
    const isAllowed = await checkRateLimit(`forgot-password-ip:${ip}`, 'forgot-password', 3, 1800);
    if (!isAllowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const body = await req.json();
    const result = ForgotPasswordSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ error: 'Invalid input', details: result.error.format() }, { status: 400 });
    }

    const { email, turnstileToken } = result.data;

    // Verify Turnstile
    const isHuman = await verifyTurnstile(turnstileToken);
    if (!isHuman) {
      return NextResponse.json({ error: 'Security verification failed. Please try again.' }, { status: 403 });
    }

    await connectDB();
    
    const user = await User.findOne({ email });

    // ALWAYS return the same success message to prevent email enumeration
    const successResponse = NextResponse.json(
      { success: true, message: "If an account exists, we've sent reset instructions." }, 
      { status: 200 }
    );

    if (!user || user.status !== 'active') {
      return successResponse;
    }

    // Generate reset token
    const token = await createPasswordReset(user._id.toString());
    
    // Build reset URL
    const baseUrl = process.env.APP_BASE_URL || 'http://localhost:3000';
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;

    // Send email
    await sendPasswordResetEmail(email, resetUrl);

    return successResponse;
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
