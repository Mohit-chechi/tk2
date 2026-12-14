import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models';

export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find().sort({ sortOrder: 1 }).lean();
    return NextResponse.json(categories);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to load categories' }, { status: 500 });
  }
}
