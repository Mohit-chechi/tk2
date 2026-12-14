import { NextRequest, NextResponse } from 'next/server';
import { SendOtpSchema, normalizePhone } from '@/lib/auth/validation';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { verifyTurnstile } from '@/lib/auth/turnstile';
import { sendOtp } from '@/lib/auth/sms';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    
    // Rate limit: 5 OTP sends per IP per 10 minutes (600s)
    const isIpAllowed = await checkRateLimit(`otp-ip:${ip}`, 'send-otp', 5, 600);
    if (!isIpAllowed) {
      return NextResponse.json({ error: 'Too many requests from this IP. Please try again later.' }, { status: 429 });
    }

    const body = await req.json();
    const result = SendOtpSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ error: 'Invalid input', details: result.error.format() }, { status: 400 });
    }

    const { phone: rawPhone, turnstileToken } = result.data;

    // Verify Turnstile
    const isHuman = await verifyTurnstile(turnstileToken);
    if (!isHuman) {
      return NextResponse.json({ error: 'Security verification failed. Please try again.' }, { status: 403 });
    }

    const normalizedPhone = normalizePhone(rawPhone);

    // Rate limit: 3 OTP sends per phone number per 15 minutes (900s)
    const isPhoneAllowed = await checkRateLimit(`otp-phone:${normalizedPhone}`, 'send-otp', 3, 900);
    if (!isPhoneAllowed) {
      return NextResponse.json({ error: 'Too many OTP requests for this number. Please wait.' }, { status: 429 });
    }

    const success = await sendOtp(normalizedPhone);

    if (success) {
      return NextResponse.json({ success: true, message: 'OTP sent successfully' }, { status: 200 });
    } else {
      return NextResponse.json({ error: 'Failed to send OTP. Please try again.' }, { status: 500 });
    }

  } catch (error) {
    console.error('Send OTP error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
