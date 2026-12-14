import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Order, AuditLog } from '@/lib/models';
import { requireAdmin } from '@/lib/auth-guard';
import sanitize from 'mongo-sanitize';

// PATCH /api/orders/[id]/status — admin updates order status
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
    const { status, adminNotes } = sanitizedBody;

    const VALID_STATUSES = ['placed', 'acknowledged', 'fulfilled', 'cancelled'];
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const order = await Order.findById(id);
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    const prevStatus = order.status;
    order.status = status;
    order.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy: (session!.user as any).id,
    });
    if (adminNotes !== undefined) order.adminNotes = adminNotes;
    await order.save();

    // Audit log
    await AuditLog.create({
      action: 'order_status_changed',
      adminId: (session!.user as any).id,
      adminEmail: session!.user?.email,
      targetType: 'order',
      targetId: order._id,
      changes: { status: { before: prevStatus, after: status } },
    });

    return NextResponse.json({ success: true, order: { _id: order._id, status: order.status } });
  } catch (err) {
    console.error('[PATCH /api/orders/:id/status]', err);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}

