"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Pencil, Plus, Trash2, AlertTriangle } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";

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

function fmt(p: string | number) {
  return Number(p).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api
      .get<Product[]>("/products")
      .then((r) => setProducts(r.data))
      .catch((e) =>
        setError(e?.response?.data?.message || "Error cargando productos"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = products.filter(
    (p) =>
      !q ||
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.category.toLowerCase().includes(q.toLowerCase()),
  );

  const onDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.delete(`/products/${id}`);
      setProducts((curr) => curr.filter((p) => p.id !== id));
    } catch (e: any) {
      alert(e?.response?.data?.message || "No se pudo borrar");
    } finally {
      setDeletingId(null);
    }
  };

  const totalStock = filtered.reduce((s, p) => s + p.stock, 0);
  const lowStock = filtered.filter((p) => p.stock > 0 && p.stock < 5).length;
  const outOfStock = filtered.filter((p) => p.stock <= 0).length;

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Productos
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Gestiona tu inventario y precios.
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Nuevo producto
          </Button>
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Stat label="Productos" value={filtered.length} />
        <Stat label="Stock total" value={totalStock} sub="unidades" />
        <Stat
          label="Alertas"
          value={outOfStock + lowStock}
          sub={`${outOfStock} sin stock, ${lowStock} bajos`}
          warning={outOfStock + lowStock > 0}
        />
      </div>

      <div className="mt-6">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nombre o categoria..."
          className="w-full max-w-md rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-white/30"
        />
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs text-white/40">
                <th className="px-6 py-3 font-medium">Producto</th>
                <th className="px-6 py-3 font-medium">Categoria</th>
                <th className="px-6 py-3 text-right font-medium">Precio</th>
                <th className="px-6 py-3 text-right font-medium">Stock</th>
                <th className="px-6 py-3 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-white/40">
                    Cargando...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-white/40">
                    Sin productos.
                  </td>
                </tr>
              )}
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                        {p.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-medium">{p.name}</div>
                        {p.featured && (
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                            Destacado
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right font-medium">
                    {fmt(p.price)}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <span
                      className={
                        p.stock <= 0
                          ? "rounded-full bg-red-500/15 px-2 py-0.5 text-xs text-red-300"
                          : p.stock < 5
                          ? "rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-300"
                          : "text-white/80"
                      }
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Link href={`/admin/products/${p.id}/edit`}>
                        <button className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white">
                          <Pencil className="h-4 w-4" />
                        </button>
                      </Link>
                      <button
                        onClick={() => {
                          if (confirm(`Borrar "${p.name}"?`)) onDelete(p.id);
                        }}
                        disabled={deletingId === p.id}
                        className="rounded-lg p-2 text-white/60 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  warning,
}: {
  label: string;
  value: number | string;
  sub?: string;
  warning?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-2 text-xs text-white/50">
        {warning && <AlertTriangle className="h-3 w-3 text-amber-400" />}
        {label}
      </div>
      <div className="mt-1.5 text-2xl font-semibold">{value}</div>
      {sub && <div className="text-xs text-white/40">{sub}</div>}
    </div>
  );
}
