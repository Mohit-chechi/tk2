import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Order } from '@/lib/models';
import { requireAuth } from '@/lib/auth-guard';
import sanitize from 'mongo-sanitize';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAuth();
  if (error) return error;

  try {
    await connectDB();
    const resolvedParams = await params;
    const id = sanitize(resolvedParams.id);
    const order = await Order.findById(id).lean();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const userId = (session!.user as any).id;
    const role   = (session!.user as any).role;

    // Authorization check: Admin can view all, customer only their own
    if (role !== 'admin' && order.customerId.toString() !== userId) {
      return NextResponse.json({ error: 'Unauthorized access' }, { status: 403 });
    }

    return NextResponse.json(order);
  } catch (err) {
    console.error('[GET /api/orders/[id]]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

