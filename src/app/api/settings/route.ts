import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Settings } from '@/lib/models';

export async function GET() {
  try {
    await connectDB();
    const settings = await Settings.findById('global').lean();
    return NextResponse.json(settings || {});
  } catch (err) {
    return NextResponse.json({ error: 'Failed to load settings' }, { status: 500 });
  }
}
