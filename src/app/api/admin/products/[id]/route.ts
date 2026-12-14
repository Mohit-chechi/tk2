import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product, Category, AuditLog } from '@/lib/models';
import { requireAdmin } from '@/lib/auth-guard';
import sanitize from 'mongo-sanitize';

// GET /api/admin/products/[id] — fetch single product details for edit form
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const resolvedParams = await params;
    const id = sanitize(resolvedParams.id);
    const product = await Product.findById(id).lean();

    if (!product || product.isDeleted) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

// DELETE /api/admin/products/[id] — soft delete
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const resolvedParams = await params;
    const id = sanitize(resolvedParams.id);
    const product = await Product.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, isVisible: false, deletedAt: new Date() } },
      { new: true }
    );

    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    await AuditLog.create({
      action: 'product_deleted',
      adminId: (session!.user as any).id,
      adminEmail: session!.user?.email,
      targetType: 'product',
      targetId: product._id,
      changes: { name: product.name },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}

// PUT /api/admin/products/[id] — update product
export async function PUT(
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

    const product = await Product.findById(id);
    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // Validate and limit updates to safe keys
    const ALLOWED = [
      'name', 'slug', 'categorySlug', 'unitType', 'pricePerUnit', 'unitSize',
      'minOrderQty', 'orderStep', 'description', 'detailIngredients',
      'detailProcess', 'detailStorage', 'imageUrl', 'imageUrl2', 'isVisible',
      'isInStock', 'isMostLoved', 'isNewArrival', 'isLimited', 'tags', 'sortOrder'
    ];

    const updates: Record<string, any> = {};
    for (const key of ALLOWED) {
      if (sanitizedBody[key] !== undefined) {
        updates[key] = sanitizedBody[key];
      }
    }

    // Resolve category if categorySlug is updated
    if (updates.categorySlug) {
      const category = await Category.findOne({ slug: updates.categorySlug });
      if (!category) {
        return NextResponse.json({ error: 'Category not found' }, { status: 400 });
      }
      updates.category = category._id;
      delete updates.categorySlug;
    }

    // Track price changes
    if (updates.pricePerUnit && updates.pricePerUnit !== product.pricePerUnit) {
      product.priceHistory.push({
        price: updates.pricePerUnit,
        unitSize: updates.unitSize || product.unitSize,
        changedAt: new Date(),
        changedBy: (session!.user as any).id,
      });
    }

    Object.assign(product, updates);
    await product.save();

    await AuditLog.create({
      action: 'product_updated',
      adminId: (session!.user as any).id,
      adminEmail: session!.user?.email,
      targetType: 'product',
      targetId: product._id,
      changes: updates,
    });

    return NextResponse.json(product);
  } catch (err) {
    console.error('[PUT /api/admin/products/:id]', err);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

