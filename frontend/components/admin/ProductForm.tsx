"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";

export type ProductFormValues = {
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  category: string;
  featured: boolean;
};

const CATEGORIES = [
  "Laptops",
  "Smartphones",
  "Audio",
  "Monitores",
  "Tablets",
  "Accesorios",
  "Otros",
];

export default function ProductForm({
  initial,
  productId,
}: {
  initial?: Partial<ProductFormValues>;
  productId?: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    price: initial?.price ?? 0,
    stock: initial?.stock ?? 0,
    imageUrl: initial?.imageUrl ?? "",
    category: initial?.category ?? "Otros",
    featured: initial?.featured ?? false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = <K extends keyof ProductFormValues>(
    key: K,
    val: ProductFormValues[K],
  ) => setValues((v) => ({ ...v, [key]: val }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = {
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        price: Number(values.price),
        stock: Number(values.stock),
        imageUrl: values.imageUrl.trim() || undefined,
        category: values.category,
        featured: values.featured,
      };
      if (productId) {
        await api.patch(`/products/${productId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="grid max-w-4xl gap-6 lg:grid-cols-[1fr_300px]"
    >
      <div className="space-y-5 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
        <div>
          <Label htmlFor="name">Nombre</Label>
          <Input
            id="name"
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            required
            placeholder="MacBook Pro 14"
            className="mt-1.5"
          />
        </div>

        <div>
          <Label htmlFor="description">Descripcion</Label>
          <textarea
            id="description"
            value={values.description}
            onChange={(e) => update("description", e.target.value)}
            rows={4}
            placeholder="Especificaciones, caracteristicas..."
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-white/40 focus:bg-white/10"
          />
        </div>

        <div>
          <Label htmlFor="imageUrl">URL de imagen</Label>
          <Input
            id="imageUrl"
            value={values.imageUrl}
            onChange={(e) => update("imageUrl", e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="mt-1.5"
          />
          {values.imageUrl && (
            <div className="mt-3 h-32 w-32 overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={values.imageUrl}
                alt="preview"
                className="h-full w-full object-cover"
                onError={(e) => ((e.target as HTMLImageElement).style.opacity = "0.3")}
              />
            </div>
          )}
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
        <div>
          <Label htmlFor="category">Categoria</Label>
          <select
            id="category"
            value={values.category}
            onChange={(e) => update("category", e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none focus:border-white/40"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-zinc-900">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="price">Precio (ARS)</Label>
          <Input
            id="price"
            type="number"
            min="0"
            step="100"
            value={values.price}
            onChange={(e) => update("price", Number(e.target.value))}
            required
            className="mt-1.5"
          />
        </div>

        <div>
          <Label htmlFor="stock">Stock</Label>
          <Input
            id="stock"
            type="number"
            min="0"
            value={values.stock}
            onChange={(e) => update("stock", Number(e.target.value))}
            required
            className="mt-1.5"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <input
            type="checkbox"
            checked={values.featured}
            onChange={(e) => update("featured", e.target.checked)}
            className="h-4 w-4 rounded accent-indigo-500"
          />
          <div>
            <div className="text-sm font-medium">Destacado</div>
            <div className="text-xs text-white/50">Mostrar en home</div>
          </div>
        </label>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Button
            type="submit"
            disabled={loading}
            className="w-full justify-center"
          >
            {loading ? "Guardando..." : productId ? "Guardar cambios" : "Crear producto"}
          </Button>
          <Link href="/admin/products">
            <Button type="button" variant="ghost" className="w-full justify-center">
              Cancelar
            </Button>
          </Link>
        </div>
      </div>
    </form>
  );
}
