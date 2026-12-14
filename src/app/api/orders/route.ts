import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Order, Product, User } from '@/lib/models';
import { generateOrderId } from '@/lib/server-utils';
import { requireAuth } from '@/lib/auth-guard';
import { z } from 'zod';

// ─── Validation Schema ───────────────────────────────────────
const AddressSchema = z.object({
  fullName:  z.string().min(2).max(50).trim(),
  phone:     z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number'),
  houseNo:   z.string().min(1).max(100).trim(),
  street:    z.string().min(1).max(150).trim(),
  landmark:  z.string().max(100).trim().optional(),
  city:      z.string().min(2).max(50).trim(),
  state:     z.string().min(2).max(50).trim(),
  pincode:   z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  directions:z.string().max(300).trim().optional(),
});

const OrderItemSchema = z.object({
  productId: z.string().min(24).max(24),
  quantity:  z.number().positive(),
});

const CreateOrderSchema = z.object({
  items:   z.array(OrderItemSchema).min(1).max(20),
  address: AddressSchema,
});

// ─── POST /api/orders ────────────────────────────────────────
export async function POST(req: NextRequest) {
  // 1. Auth check
  const { error: authError, session } = await requireAuth();
  if (authError) return authError;

  try {
    await connectDB();

    // 2. Parse & validate input
    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
    }
    const { items, address } = parsed.data;

    // 3. Re-fetch ALL products server-side — NEVER trust client prices
    const productIds = items.map(i => i.productId);
    const products = await Product.find({
      _id: { $in: productIds },
      isVisible: true,
      isDeleted: false,
    }).lean();

    if (products.length !== productIds.length) {
      return NextResponse.json({ error: 'One or more products are unavailable' }, { status: 400 });
    }

    // 4. Validate availability and minimum quantities
    const outOfStock = products.filter((p: any) => !p.isInStock);
    if (outOfStock.length > 0) {
      return NextResponse.json({
        error: 'Some items are out of stock',
        items: outOfStock.map((p: any) => p.name),
      }, { status: 400 });
    }

    // 5. Build server-calculated order items
    const orderItems = items.map(item => {
      const product = products.find((p: any) => p._id.toString() === item.productId) as any;
      if (item.quantity < product.minOrderQty) {
        throw new Error(`Minimum order for ${product.name} is ${product.minOrderQty}${product.unitType === 'weight' ? 'g' : ''}`);
      }
      const subtotal = Math.round(((product.pricePerUnit / product.unitSize) * item.quantity) * 100) / 100;
      return {
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        unit: product.unitType === 'weight' ? 'g' : 'pcs',
        priceAtOrder: product.pricePerUnit,
        unitSizeAtOrder: product.unitSize,
        subtotal,
      };
    });

    const estimatedTotal = Math.round(orderItems.reduce((s, i) => s + i.subtotal, 0) * 100) / 100;

    // 6. Get customer details from DB
    const user = await User.findById((session!.user as any).id).lean() as any;
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    // Rate limiting: max 5 orders per user per hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentOrdersCount = await Order.countDocuments({
      customerId: user._id,
      createdAt: { $gte: oneHourAgo },
    });
    if (recentOrdersCount >= 5) {
      return NextResponse.json({ error: 'Too many orders placed recently. Please wait an hour before placing another order.' }, { status: 429 });
    }

    // 7. Generate atomic order ID
    const orderId = await generateOrderId();

    // 8. Create order
    const order = await Order.create({
      orderId,
      customerId: user._id,
      customerName: user.name || address.fullName,
      customerPhone: user.phone || address.phone,
      customerEmail: user.email,
      items: orderItems,
      estimatedTotal,
      address,
      status: 'placed',
      statusHistory: [{ status: 'placed', changedAt: new Date() }],
    });

    return NextResponse.json({ orderId: order.orderId, _id: order._id.toString() }, { status: 201 });
  } catch (err: any) {
    console.error('[POST /api/orders]', err);
    if (err.message?.includes('Minimum order')) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  }
}

// ─── GET /api/orders ─────────────────────────────────────────
export async function GET(req: NextRequest) {
  const { error: authError, session } = await requireAuth();
  if (authError) return authError;

  try {
    await connectDB();
    const userId = (session!.user as any).id;
    const role   = (session!.user as any).role;

    const { searchParams } = new URL(req.url);
    const page   = parseInt(searchParams.get('page') || '1');
    const limit  = Math.min(parseInt(searchParams.get('limit') || '10'), 50);
    const status = searchParams.get('status');
    const skip   = (page - 1) * limit;

    // Admins can see all orders; customers only their own
    const filter: Record<string, any> = role === 'admin' ? {} : { customerId: userId };
    if (status) filter.status = status;

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(filter),
    ]);

    return NextResponse.json({ orders, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('[GET /api/orders]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
