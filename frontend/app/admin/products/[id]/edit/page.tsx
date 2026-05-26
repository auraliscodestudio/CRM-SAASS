"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import ProductForm, { ProductFormValues } from "@/components/admin/ProductForm";
import { api } from "@/lib/api";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: string | number;
  stock: number;
  imageUrl: string | null;
  category: string;
  featured: boolean;
};

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [initial, setInitial] = useState<Partial<ProductFormValues> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Product>(`/products/${id}`)
      .then((r) =>
        setInitial({
          name: r.data.name,
          description: r.data.description ?? "",
          price: Number(r.data.price),
          stock: r.data.stock,
          imageUrl: r.data.imageUrl ?? "",
          category: r.data.category,
          featured: r.data.featured,
        }),
      )
      .catch(() => setError("No se pudo cargar el producto"));
  }, [id]);

  return (
    <div className="px-6 py-8 md:px-10">
      <Link href="/admin/products" className="text-sm text-white/60 hover:text-white">
        &larr; Productos
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
        Editar producto
      </h1>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="mt-8">
        {initial ? (
          <ProductForm initial={initial} productId={id} />
        ) : !error ? (
          <div className="text-white/40">Cargando...</div>
        ) : null}
      </div>
    </div>
  );
}
