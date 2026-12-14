import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { requireAuth } from '@/lib/auth-guard';
import { z } from 'zod';

const AddressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']),
  fullName: z.string().min(2).max(50).trim(),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number'),
  houseNo: z.string().min(1).max(100).trim(),
  street: z.string().min(1).max(150).trim(),
  landmark: z.string().max(100).trim().optional().default(''),
  city: z.string().min(2).max(50).trim(),
  state: z.string().min(2).max(50).trim(),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  directions: z.string().max(300).trim().optional().default(''),
  isDefault: z.boolean().optional().default(false),
});

// GET /api/users/me/addresses — List all saved addresses
export async function GET() {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const userId = (session.user as any).id;
    const user = await User.findById(userId).lean();
    return NextResponse.json(user?.savedAddresses || []);
  } catch (err) {
    console.error('[GET /api/users/me/addresses]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/users/me/addresses — Add a new address
export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const userId = (session.user as any).id;
    const body = await req.json();

    const parsed = AddressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
    }

    const newAddress = parsed.data;
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (newAddress.isDefault) {
      user.savedAddresses.forEach(a => { a.isDefault = false; });
    } else if (user.savedAddresses.length === 0) {
      newAddress.isDefault = true; // Make first address default
    }

    user.savedAddresses.push(newAddress as any);
    await user.save();
    return NextResponse.json(user.savedAddresses);
  } catch (err) {
    console.error('[POST /api/users/me/addresses]', err);
    return NextResponse.json({ error: 'Failed to add address' }, { status: 500 });
  }
}

// PUT /api/users/me/addresses — Edit an existing address
export async function PUT(req: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const userId = (session.user as any).id;
    const body = await req.json();
    const { _id, ...rest } = body;

    if (!_id) {
      return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
    }

    const parsed = AddressSchema.safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
    }

    const updatedAddress = parsed.data;
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const addressIndex = user.savedAddresses.findIndex(a => a._id?.toString() === _id);
    if (addressIndex === -1) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    if (updatedAddress.isDefault) {
      user.savedAddresses.forEach(a => { a.isDefault = false; });
    }

    Object.assign(user.savedAddresses[addressIndex], updatedAddress);
    await user.save();
    return NextResponse.json(user.savedAddresses);
  } catch (err) {
    console.error('[PUT /api/users/me/addresses]', err);
    return NextResponse.json({ error: 'Failed to update address' }, { status: 500 });
  }
}

// DELETE /api/users/me/addresses — Delete a saved address
export async function DELETE(req: NextRequest) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const userId = (session.user as any).id;
    const { searchParams } = new URL(req.url);
    const addressId = searchParams.get('id');

    if (!addressId) {
      return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const addressIndex = user.savedAddresses.findIndex(a => a._id?.toString() === addressId);
    if (addressIndex === -1) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }

    const wasDefault = user.savedAddresses[addressIndex].isDefault;
    user.savedAddresses.splice(addressIndex, 1);

    // If default was deleted, assign default to another address if exists
    if (wasDefault && user.savedAddresses.length > 0) {
      user.savedAddresses[0].isDefault = true;
    }

    await user.save();
    return NextResponse.json(user.savedAddresses);
  } catch (err) {
    console.error('[DELETE /api/users/me/addresses]', err);
    return NextResponse.json({ error: 'Failed to delete address' }, { status: 500 });
  }
}
