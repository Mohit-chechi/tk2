import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { requireAuth } from '@/lib/auth-guard';
import { z } from 'zod';

const UpdateProfileSchema = z.object({
  name: z.string().min(2).max(50).trim().optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number').optional().nullable(),
});

export async function GET() {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const userId = (session.user as any).id;
    const user = await User.findById(userId).select('-password').lean();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json(user);
  } catch (err) {
    console.error('[GET /api/users/me]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const userId = (session.user as any).id;
    const body = await req.json();
    
    const parsed = UpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
    }

    const { name, phone } = parsed.data;
    const updates: Record<string, any> = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone || '';

    const user = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true }).select('-password').lean();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (err) {
    console.error('[PUT /api/users/me]', err);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
