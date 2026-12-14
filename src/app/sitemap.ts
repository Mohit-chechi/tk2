import { MetadataRoute } from 'next';
import { connectDB } from '@/lib/db';
import { Category, Product } from '@/lib/models';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL || 'https://talheri-kissan.vercel.app';

  // Static routes
  const staticRoutes = [
    '',
    '/about',
    '/contact',
    '/products',
  ].map(route => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  try {
    await connectDB();

    // Fetch dynamic categories
    const categories = await Category.find({}).lean();
    const categoryRoutes = categories.map(cat => ({
      url: `${baseUrl}/products/${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));

    // Fetch dynamic products
    const products = await Product.find({ isVisible: true, isDeleted: false }).lean();
    const productRoutes = products.map(prod => ({
      url: `${baseUrl}/products/item/${prod.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch (err) {
    console.error('Error generating sitemap:', err);
    return staticRoutes;
  }
}
