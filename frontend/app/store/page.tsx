"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, ShoppingCart } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { useCart } from "@/lib/cart";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: string | number;
  stock: number;
  imageUrl: string | null;
  category: string;
};

function fmt(p: string | number) {
  return Number(p).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}

export default function StorePage() {
  const params = useSearchParams();
  const router = useRouter();
  const activeCategory = params.get("category") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<{ category: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const [sort, setSort] = useState<"recent" | "price-asc" | "price-desc">("recent");
  const { add } = useCart();

  useEffect(() => {
    setLoading(true);
    const q = activeCategory ? `?category=${encodeURIComponent(activeCategory)}` : "";
    Promise.all([
      api.get<Product[]>(`/products${q}`),
      api.get<{ category: string; count: number }[]>("/products/categories"),
    ])
      .then(([p, c]) => {
        setProducts(p.data);
        setCats(c.data);
      })
      .catch((e) =>
        setError(
          e?.response?.data?.message ||
            "No se pudo cargar el catalogo. Esta el backend corriendo?",
        ),
      )
      .finally(() => setLoading(false));
  }, [activeCategory]);

  const sorted = useMemo(() => {
    const copy = [...products];
    if (sort === "price-asc") copy.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-desc") copy.sort((a, b) => Number(b.price) - Number(a.price));
    return copy;
  }, [products, sort]);

  const setCategory = (c: string) => {
    if (c) router.push(`/store?category=${encodeURIComponent(c)}`);
    else router.push("/store");
  };

  const handleAdd = (p: Product) => {
    add(
      { productId: p.id, name: p.name, price: Number(p.price), imageUrl: p.imageUrl },
      1,
    );
    setAdded(p.id);
    setTimeout(() => setAdded((c) => (c === p.id ? null : c)), 1500);
  };

  return (
    <main className="min-h-screen bg-black">
      <Navbar />

      <section className="mx-auto max-w-7xl px-6 pt-12 pb-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            {activeCategory || "Catalogo"}
          </h1>
          <p className="mt-2 text-white/60">
            {products.length} producto{products.length === 1 ? "" : "s"}{" "}
            {activeCategory ? `en ${activeCategory}` : "disponibles"}
          </p>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
          {/* Sidebar categorias */}
          <aside className="h-fit rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="text-xs font-medium uppercase tracking-wider text-white/40">
              Categorias
            </div>
            <ul className="mt-3 space-y-1">
              <li>
                <button
                  onClick={() => setCategory("")}
                  className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm transition ${
                    !activeCategory
                      ? "bg-white text-black"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  Todos
                </button>
              </li>
              {cats.map((c) => (
                <li key={c.category}>
                  <button
                    onClick={() => setCategory(c.category)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm transition ${
                      activeCategory === c.category
                        ? "bg-white text-black"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span>{c.category}</span>
                    <span className="text-xs opacity-60">{c.count}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-6 text-xs font-medium uppercase tracking-wider text-white/40">
              Ordenar
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
              className="mt-3 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/30"
            >
              <option value="recent">Recientes</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
            </select>
          </aside>

          <div>
            {error && (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-300">
                {error}
              </div>
            )}
            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[4/5] animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]"
                  />
                ))}
              </div>
            ) : sorted.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center text-white/60">
                No hay productos en esta categoria.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {sorted.map((p, i) => (
                  <motion.article
                    key={p.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: (i % 6) * 0.04 }}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-white/20 hover:bg-white/[0.07]"
                  >
                    <Link href={`/product/${p.id}`}>
                      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-zinc-900 to-zinc-950">
                        {p.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        )}
                        <div className="absolute left-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider backdrop-blur">
                          {p.category}
                        </div>
                        {p.stock <= 0 && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-semibold">
                            Sin stock
                          </div>
                        )}
                      </div>
                    </Link>
                    <div className="p-5">
                      <Link href={`/product/${p.id}`}>
                        <h3 className="line-clamp-1 font-medium hover:underline">{p.name}</h3>
                      </Link>
                      {p.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-white/50">
                          {p.description}
                        </p>
                      )}
                      <div className="mt-4 flex items-center justify-between">
                        <div className="text-lg font-semibold">{fmt(p.price)}</div>
                        <Button
                          onClick={() => handleAdd(p)}
                          disabled={p.stock <= 0}
                          className="gap-2"
                        >
                          {added === p.id ? (
                            <><Check className="h-4 w-4" /> Listo</>
                          ) : (
                            <><ShoppingCart className="h-4 w-4" /> Agregar</>
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
