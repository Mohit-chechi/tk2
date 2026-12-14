import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product, AuditLog } from '@/lib/models';
import { requireAdmin } from '@/lib/auth-guard';
import sanitize from 'mongo-sanitize';

// PATCH /api/admin/products/[id]/toggle — toggle boolean fields quickly
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const resolvedParams = await params;
    const id = sanitize(resolvedParams.id);
    
    const body = await req.json();
    const sanitizedBody = sanitize(body);
    const { field, value } = sanitizedBody;

    const ALLOWED_FIELDS = ['isVisible', 'isInStock', 'isMostLoved', 'isNewArrival', 'isLimited'];
    if (!ALLOWED_FIELDS.includes(field)) {
      return NextResponse.json({ error: 'Invalid field' }, { status: 400 });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: { [field]: value } },
      { new: true }
    );

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    await AuditLog.create({
      action: 'product_updated',
      adminId: (session!.user as any).id,
      adminEmail: session!.user?.email,
      targetType: 'product',
      targetId: product._id,
      changes: { [field]: { before: !value, after: value } },
    });

    return NextResponse.json({ success: true, [field]: value });
  } catch (err) {
    return NextResponse.json({ error: 'Toggle failed' }, { status: 500 });
  }
}

