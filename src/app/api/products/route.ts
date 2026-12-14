import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product, Category } from '@/lib/models';
import sanitize from 'mongo-sanitize';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);

    const category  = sanitize(searchParams.get('category'));
    const mostLoved = searchParams.get('mostLoved') === 'true';
    const tag       = sanitize(searchParams.get('tag'));
    const sort      = searchParams.get('sort') || 'sortOrder';
    const limit     = Math.min(parseInt(searchParams.get('limit') || '20'), 50);
    const page      = parseInt(searchParams.get('page') || '1');
    const skip      = (page - 1) * limit;
    const search    = sanitize(searchParams.get('search'));

    // Base filter: always exclude deleted and hidden products
    const filter: Record<string, any> = {
      isDeleted: false,
      isVisible: true,
    };

    if (mostLoved) filter.isMostLoved = true;
    if (tag)       filter.tags = tag;
    if (search)    filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

    // Category can be by slug (from URL) or by ObjectId
    if (category) {
      // Try to find category by slug first
      const cat = await Category.findOne({ slug: category }).lean();
      if (cat) {
        filter.category = (cat as any)._id;
      } else {
        // Return empty — unknown category slug
        return NextResponse.json({ products: [], total: 0, page, pages: 0 });
      }
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      sortOrder:   { sortOrder: 1, createdAt: -1 },
      newest:      { createdAt: -1 },
      'most-loved':{ isMostLoved: -1, sortOrder: 1 },
      'price-asc': { pricePerUnit: 1 },
      'price-desc':{ pricePerUnit: -1 },
    };
    const sortObj = sortMap[sort] || sortMap.sortOrder;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return NextResponse.json({
      products,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error('[GET /api/products]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
