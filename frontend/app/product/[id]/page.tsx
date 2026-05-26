import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailClient, { type Product } from "./ProductDetailClient";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const revalidate = 300;

async function getProduct(id: string): Promise<Product | null> {
  const r = await fetch(`${API_URL}/products/${id}`, {
    next: { revalidate: 300 },
  });
  if (!r.ok) return null;
  return r.json();
}

async function getRelated(category: string, excludeId: string): Promise<Product[]> {
  const r = await fetch(
    `${API_URL}/products?category=${encodeURIComponent(category)}`,
    { next: { revalidate: 300 } },
  );
  if (!r.ok) return [];
  const all: Product[] = await r.json();
  return all.filter((p) => p.id !== excludeId).slice(0, 4);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) {
    return { title: "Producto no encontrado | TechStore" };
  }
  const title = `${p.name} | TechStore`;
  const description =
    p.description?.slice(0, 160) ||
    `Comprá ${p.name} en TechStore. Envío gratis, garantía oficial.`;
  const canonical = `${SITE_URL}/product/${p.id}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      images: p.imageUrl ? [{ url: p.imageUrl }] : undefined,
      siteName: "TechStore",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: p.imageUrl ? [p.imageUrl] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const related = await getRelated(product.category, product.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    image: product.imageUrl ?? undefined,
    sku: product.id,
    category: product.category,
    offers: {
      "@type": "Offer",
      price: Number(product.price),
      priceCurrency: "ARS",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/product/${product.id}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} related={related} />
    </>
  );
}
