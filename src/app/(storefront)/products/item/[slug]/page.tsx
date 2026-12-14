import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models';
import { notFound } from 'next/navigation';
import ProductDetailClient from './ProductDetailClient';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    await connectDB();
    const product = await Product.findOne({ slug, isDeleted: false }).lean();
    if (!product) {
      return { title: 'Product Not Found — Talheri Kissan' };
    }
    return {
      title: `${product.name} — Talheri Kissan`,
      description: product.description || `Buy fresh, organic ${product.name} from Talheri Kissan. Handmade weekly, chemical free.`,
    };
  } catch {
    return { title: 'Product Details — Talheri Kissan' };
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  
  await connectDB();
  const product = await Product.findOne({ slug, isDeleted: false })
    .populate('category', 'name slug description')
    .lean();
    
  if (!product) {
    notFound();
  }

  // Fetch related products (same category, excluding current product, in stock first)
  const related = await Product.find({
    category: (product as any).category._id,
    _id: { $ne: product._id },
    isDeleted: false,
    isVisible: true,
  })
    .sort({ isInStock: -1, sortOrder: 1, createdAt: -1 })
    .limit(4)
    .lean();

  // Helper to serialize Mongoose documents safely
  const serializeProduct = (p: any) => ({
    _id: p._id.toString(),
    name: p.name,
    slug: p.slug,
    category: p.category ? {
      _id: p.category._id.toString(),
      name: p.category.name,
      slug: p.category.slug,
    } : null,
    unitType: p.unitType,
    pricePerUnit: p.pricePerUnit,
    unitSize: p.unitSize,
    minOrderQty: p.minOrderQty,
    orderStep: p.orderStep || 0,
    description: p.description || '',
    detailIngredients: p.detailIngredients || '',
    detailProcess: p.detailProcess || '',
    detailStorage: p.detailStorage || '',
    imageUrl: p.imageUrl,
    imageUrl2: p.imageUrl2 || '',
    isInStock: p.isInStock,
    isMostLoved: p.isMostLoved,
    isNewArrival: p.isNewArrival,
    isLimited: p.isLimited,
  });

  const serializedProduct = serializeProduct(product);
  const serializedRelated = related.map(serializeProduct);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': serializedProduct.name,
    'description': serializedProduct.description || `Pure organic ${serializedProduct.name} from Talheri Kissan`,
    'image': serializedProduct.imageUrl,
    'brand': {
      '@type': 'Brand',
      'name': 'Talheri Kissan',
    },
    'offers': {
      '@type': 'Offer',
      'price': String(serializedProduct.pricePerUnit),
      'priceCurrency': 'INR',
      'availability': serializedProduct.isInStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      'priceSpecification': {
        '@type': 'UnitPriceSpecification',
        'price': String(serializedProduct.pricePerUnit),
        'priceCurrency': 'INR',
        'referenceQuantity': {
          '@type': 'QuantitativeValue',
          'value': String(serializedProduct.unitSize),
          'unitCode': serializedProduct.unitType === 'weight' ? 'GRM' : 'C62',
        },
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={serializedProduct as any}
        relatedProducts={serializedRelated as any}
      />
    </>
  );
}
