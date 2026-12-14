import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product, Category, AuditLog } from '@/lib/models';
import { requireAdmin } from '@/lib/auth-guard';
import { z } from 'zod';

const ProductSchema = z.object({
  name:             z.string().min(2).max(80).trim(),
  slug:             z.string().min(2).max(80).toLowerCase().trim().optional(),
  categorySlug:     z.string().min(1),
  unitType:         z.enum(['weight', 'piece']),
  pricePerUnit:     z.number().positive().max(10000),
  unitSize:         z.number().positive(),
  minOrderQty:      z.number().positive(),
  orderStep:        z.number().positive().optional(),
  description:      z.string().max(1000).optional(),
  detailIngredients:z.string().max(500).optional(),
  detailProcess:    z.string().max(500).optional(),
  detailStorage:    z.string().max(500).optional(),
  imageUrl:         z.string().url(),
  imageUrl2:        z.string().url().optional().nullable(),
  isVisible:        z.boolean().optional(),
  isInStock:        z.boolean().optional(),
  isMostLoved:      z.boolean().optional(),
  isNewArrival:     z.boolean().optional(),
  isLimited:        z.boolean().optional(),
  tags:             z.array(z.enum(['gifting','festival','daily','kids','health','aftermeal'])).optional(),
  sortOrder:        z.number().optional(),
});

// GET /api/admin/products — admin sees ALL products including hidden
export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const limit  = Math.min(parseInt(searchParams.get('limit') || '50'), 200);

    const filter: Record<string, any> = { isDeleted: false };
    if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort({ sortOrder: 1, createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ products, total: products.length });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

// POST /api/admin/products — create new product
export async function POST(req: NextRequest) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const body = await req.json();
    const parsed = ProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
    }

    const { categorySlug, slug, ...rest } = parsed.data;
    const category = await Category.findOne({ slug: categorySlug });
    if (!category) return NextResponse.json({ error: 'Category not found' }, { status: 400 });

    // Auto-generate slug from name if not provided
    const finalSlug = slug || rest.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    const product = await Product.create({
      ...rest,
      slug: finalSlug,
      category: category._id,
      priceHistory: [{ price: rest.pricePerUnit, unitSize: rest.unitSize, changedBy: (session!.user as any).id }],
    });

    await AuditLog.create({
      action: 'product_created',
      adminId: (session!.user as any).id,
      adminEmail: session!.user?.email,
      targetType: 'product',
      targetId: product._id,
      changes: { name: rest.name },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (err: any) {
    if (err.code === 11000) return NextResponse.json({ error: 'A product with this slug already exists' }, { status: 409 });
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
