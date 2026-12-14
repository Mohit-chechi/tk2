import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models';
import { notFound } from 'next/navigation';
import CategoryProductsClient from './CategoryProductsClient';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: categorySlug } = await params;
  try {
    await connectDB();
    const category = await Category.findOne({ slug: categorySlug }).lean();
    if (!category) {
      return { title: 'Category Not Found — Talheri Kissan' };
    }
    return {
      title: `${category.name} — Talheri Kissan`,
      description: category.description || `Shop organic ${category.name} from Talheri Kissan. Fresh batches made weekly, no preservatives.`,
    };
  } catch {
    return { title: 'Products — Talheri Kissan' };
  }
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: categorySlug } = await params;
  
  await connectDB();
  const category = await Category.findOne({ slug: categorySlug }).lean();
  if (!category) {
    notFound();
  }

  const serializedCategory = {
    _id: (category as any)._id.toString(),
    name: category.name,
    slug: category.slug,
    description: category.description || '',
  };

  return <CategoryProductsClient category={serializedCategory} />;
}
