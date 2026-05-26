"use client";

import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProduct() {
  return (
    <div className="px-6 py-8 md:px-10">
      <Link href="/admin/products" className="text-sm text-white/60 hover:text-white">
        &larr; Productos
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
        Nuevo producto
      </h1>
      <p className="mt-1 text-sm text-white/60">
        Agrega un nuevo articulo a tu catalogo.
      </p>

      <div className="mt-8">
        <ProductForm />
      </div>
    </div>
  );
}
