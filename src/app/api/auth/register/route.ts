import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { RegisterSchema } from '@/lib/auth/validation';
import { hashPassword } from '@/lib/auth/password';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { verifyTurnstile } from '@/lib/auth/turnstile';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    
    // Rate limit: 5 registrations per IP per hour (3600s)
    const isAllowed = await checkRateLimit(`register-ip:${ip}`, 'register', 5, 3600);
    if (!isAllowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const body = await req.json();
    const result = RegisterSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ error: 'Invalid input', details: result.error.format() }, { status: 400 });
    }

    const { name, email, password, turnstileToken } = result.data;

    // Verify Turnstile
    const isHuman = await verifyTurnstile(turnstileToken);
    if (!isHuman) {
      return NextResponse.json({ error: 'Security verification failed. Please try again.' }, { status: 403 });
    }

    await connectDB();
    
    // Check if email exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // Generic error
      return NextResponse.json(
        { error: 'An account with this email already exists. Try signing in.' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'customer', // Always force customer role
      authVersion: 1,
    });

    return NextResponse.json({ success: true, message: 'Registration successful' }, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
