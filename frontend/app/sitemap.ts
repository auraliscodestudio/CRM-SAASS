import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

type Product = { id: string; updatedAt: string };
type Category = { category: string };

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let products: Product[] = [];
  let categories: Category[] = [];

  try {
    const [p, c] = await Promise.all([
      fetch(`${API_URL}/products`, { next: { revalidate: 3600 } }),
      fetch(`${API_URL}/products/categories`, { next: { revalidate: 3600 } }),
    ]);
    if (p.ok) products = await p.json();
    if (c.ok) categories = await c.json();
  } catch {
    // backend offline at build time — return at least the static routes
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/store`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/store?category=${encodeURIComponent(c.category)}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/product/${p.id}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
