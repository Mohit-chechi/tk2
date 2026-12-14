import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product, Category } from '@/lib/models';

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    // ── Categories ──
    const catData = [
      { name: 'Jaggery',         slug: 'jaggery',        description: 'Pure organic jaggery in all forms',    sortOrder: 1 },
      { name: 'Jaggery Powder',  slug: 'jaggery-powder', description: 'Fine & coarse jaggery powder',         sortOrder: 2 },
      { name: 'Sweets',          slug: 'sweets',          description: 'Handmade sweets, fresh every week',    sortOrder: 3 },
      { name: 'Flours & Staples',slug: 'flour',           description: 'Stone-ground organic flours',         sortOrder: 4 },
    ];

    const categories: Record<string, any> = {};
    for (const cat of catData) {
      const existing = await Category.findOne({ slug: cat.slug });
      const saved = existing ? existing : await Category.create(cat);
      categories[cat.slug] = saved._id;
    }

    // ── Products ──
    const products = [
      {
        name: 'Khand Jaggery', slug: 'khand-jaggery',
        category: categories['jaggery'],
        unitType: 'weight', pricePerUnit: 18, unitSize: 100, minOrderQty: 250, orderStep: 250,
        description: 'Pure khand jaggery made the traditional way. No refining, no chemicals — just pure sweetness.',
        detailIngredients: '100% organic sugarcane juice. No additives.',
        detailProcess: 'Sugarcane juice is slowly boiled in iron kadhai and poured into moulds while still warm.',
        detailStorage: 'Store in a cool, dry place. Keeps fresh for 3-4 months.',
        imageUrl: 'https://images.unsplash.com/photo-1581783898377-1c85bf937427?auto=format&fit=crop&q=80&w=800',
        imageUrl2: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800',
        isVisible: true, isInStock: true, isMostLoved: true, isNewArrival: false,
        tags: ['daily', 'health', 'gifting'], sortOrder: 1,
      },
      {
        name: 'Block Jaggery (Gur)', slug: 'block-jaggery',
        category: categories['jaggery'],
        unitType: 'weight', pricePerUnit: 15, unitSize: 100, minOrderQty: 500, orderStep: 500,
        description: 'Traditional block jaggery for daily use — tea, cooking, and offering.',
        detailStorage: 'Keep away from moisture. Refrigerate in humid weather.',
        imageUrl: 'https://images.unsplash.com/photo-1610631882995-5654aa3e2840?auto=format&fit=crop&q=80&w=800',
        imageUrl2: null,
        isVisible: true, isInStock: true, isMostLoved: false,
        tags: ['daily'], sortOrder: 2,
      },
      {
        name: 'Cone Jaggery (Bellam)', slug: 'cone-jaggery',
        category: categories['jaggery'],
        unitType: 'weight', pricePerUnit: 20, unitSize: 100, minOrderQty: 200, orderStep: 200,
        description: 'Elegant cone-shaped jaggery. Beautiful for gifting and pooja.',
        imageUrl: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800',
        imageUrl2: null,
        isVisible: true, isInStock: true, isMostLoved: false, isNewArrival: true,
        tags: ['gifting', 'festival'], sortOrder: 3,
      },
      {
        name: 'Fine Jaggery Powder', slug: 'fine-jaggery-powder',
        category: categories['jaggery-powder'],
        unitType: 'weight', pricePerUnit: 22, unitSize: 100, minOrderQty: 250, orderStep: 250,
        description: 'Finely powdered jaggery — ideal for chai, milk, baking, and desserts. Dissolves quickly.',
        detailIngredients: '100% organic khand jaggery, stone-ground.',
        imageUrl: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&q=80&w=800',
        imageUrl2: null,
        isVisible: true, isInStock: true, isMostLoved: true, isNewArrival: false,
        tags: ['daily', 'health', 'kids'], sortOrder: 1,
      },
      {
        name: 'Coarse Jaggery Powder', slug: 'coarse-jaggery-powder',
        category: categories['jaggery-powder'],
        unitType: 'weight', pricePerUnit: 20, unitSize: 100, minOrderQty: 250, orderStep: 250,
        description: 'Coarsely ground jaggery powder. Great for chutneys, marinades, and rustic recipes.',
        imageUrl: 'https://images.unsplash.com/photo-1533758607508-4bc5599d4a40?auto=format&fit=crop&q=80&w=800',
        imageUrl2: null,
        isVisible: true, isInStock: true, isMostLoved: false,
        tags: ['daily'], sortOrder: 2,
      },
      {
        name: 'Besan Barfi', slug: 'besan-barfi',
        category: categories['sweets'],
        unitType: 'weight', pricePerUnit: 55, unitSize: 100, minOrderQty: 250, orderStep: 250,
        description: 'Rich, fudgy besan barfi made with desi ghee and khand jaggery. Melt-in-mouth texture.',
        detailIngredients: 'Organic besan, desi ghee, khand jaggery, cardamom.',
        detailProcess: 'Slowly roasted on low flame, set in trays, cut fresh.',
        detailStorage: 'Refrigerate. Best consumed within 5 days.',
        imageUrl: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=800',
        imageUrl2: null,
        isVisible: true, isInStock: true, isMostLoved: true,
        tags: ['gifting', 'festival', 'aftermeal'], sortOrder: 1,
      },
      {
        name: 'Til Ladoo (Sesame Balls)', slug: 'til-ladoo',
        category: categories['sweets'],
        unitType: 'piece', pricePerUnit: 12, unitSize: 1, minOrderQty: 6, orderStep: 2,
        description: 'Crispy sesame and jaggery ladoos — a winter classic. Packed with iron and calcium.',
        detailIngredients: 'White sesame seeds, khand jaggery, desi ghee.',
        imageUrl: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&q=80&w=800',
        imageUrl2: null,
        isVisible: true, isInStock: true, isMostLoved: false, isNewArrival: false,
        tags: ['health', 'aftermeal', 'kids'], sortOrder: 2,
      },
      {
        name: 'Coconut Barfi', slug: 'coconut-barfi',
        category: categories['sweets'],
        unitType: 'weight', pricePerUnit: 60, unitSize: 100, minOrderQty: 200, orderStep: 100,
        description: 'Tender coconut barfi sweetened with khand jaggery and scented with cardamom.',
        imageUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&q=80&w=800',
        imageUrl2: null,
        isVisible: true, isInStock: false, isMostLoved: false,
        tags: ['festival', 'gifting'], sortOrder: 3,
      },
      {
        name: 'Stone-ground Wheat Flour (Atta)', slug: 'wheat-atta',
        category: categories['flour'],
        unitType: 'weight', pricePerUnit: 8, unitSize: 100, minOrderQty: 1000, orderStep: 500,
        description: 'Whole wheat atta, stone-ground on chakki. Retains natural bran and nutrients. Makes soft, flavorful rotis.',
        detailIngredients: '100% organic whole wheat.',
        detailStorage: 'Store in airtight container. Use within 2 months.',
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800',
        imageUrl2: null,
        isVisible: true, isInStock: true, isMostLoved: false,
        tags: ['daily', 'health'], sortOrder: 1,
      },
    ];

    const results = [];
    for (const p of products) {
      const existing = await Product.findOne({ slug: p.slug });
      if (!existing) {
        const created = await Product.create(p);
        results.push(`Created: ${created.name}`);
      } else {
        await Product.updateOne({ slug: p.slug }, { $set: p });
        results.push(`Updated: ${existing.name}`);
      }
    }

    return NextResponse.json({ success: true, results });
  } catch (err: any) {
    console.error('[GET /api/admin/temp-seed]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
