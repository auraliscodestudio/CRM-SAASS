"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Headphones, Laptop, Monitor, Smartphone, Tablet, Cable } from "lucide-react";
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
  featured: boolean;
};

function fmt(p: string | number) {
  return Number(p).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}

const CATEGORY_ICONS: Record<string, any> = {
  Laptops: Laptop,
  Smartphones: Smartphone,
  Audio: Headphones,
  Monitores: Monitor,
  Tablets: Tablet,
  Accesorios: Cable,
};

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [latest, setLatest] = useState<Product[]>([]);
  const [cats, setCats] = useState<{ category: string; count: number }[]>([]);
  const { add } = useCart();

  useEffect(() => {
    Promise.allSettled([
      api.get<Product[]>("/products?featured=true"),
      api.get<Product[]>("/products"),
      api.get<{ category: string; count: number }[]>("/products/categories"),
    ]).then((res) => {
      const [f, all, c] = res;
      if (f.status === "fulfilled") setFeatured(f.value.data);
      if (all.status === "fulfilled") setLatest(all.value.data.slice(0, 8));
      if (c.status === "fulfilled") setCats(c.value.data);
    });
  }, []);

  const hero = featured[0];

  return (
    <main className="min-h-screen bg-black">
      <Navbar transparent />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/3 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-3xl" />
          <div className="absolute -bottom-40 right-1/4 h-[500px] w-[500px] rounded-full bg-pink-600/20 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-2 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Envios gratis a todo el pais
            </div>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
              Tecnologia que
              <br />
              <span className="bg-gradient-to-r from-indigo-300 via-pink-300 to-amber-200 bg-clip-text text-transparent">
                te mueve.
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-white/70">
              Laptops, smartphones, audio y mas. Los mejores productos
              tecnologicos con la mejor experiencia de compra.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/store">
                <Button className="gap-2 bg-gradient-to-r from-indigo-500 to-pink-500 text-white hover:opacity-90">
                  Ver catalogo <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/store?category=Laptops">
                <Button variant="outline">Ver laptops</Button>
              </Link>
            </div>
          </motion.div>

          {hero && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="relative"
            >
              <Link href={`/product/${hero.id}`}>
                <div className="group relative aspect-square overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950">
                  {hero.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={hero.imageUrl}
                      alt={hero.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <div className="text-xs font-medium uppercase tracking-wider text-white/60">
                      Destacado
                    </div>
                    <div className="mt-1 text-2xl font-semibold md:text-3xl">
                      {hero.name}
                    </div>
                    <div className="mt-1 text-xl font-medium">{fmt(hero.price)}</div>
                  </div>
                </div>
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* Categorias */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Comprar por categoria
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {cats.map((c, i) => {
            const Icon = CATEGORY_ICONS[c.category] ?? Cable;
            return (
              <motion.div
                key={c.category}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
              >
                <Link
                  href={`/store?category=${encodeURIComponent(c.category)}`}
                  className="group block rounded-2xl border border-white/10 bg-white/5 p-5 text-center transition hover:border-white/20 hover:bg-white/10"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 transition group-hover:bg-white/15">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-3 text-sm font-medium">{c.category}</div>
                  <div className="text-xs text-white/40">{c.count} productos</div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Destacados */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-8 flex items-end justify-between">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Destacados
            </h2>
            <Link href="/store" className="text-sm text-white/60 hover:text-white">
              Ver todo &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 4).map((p, i) => (
              <ProductCard key={p.id} p={p} i={i} onAdd={() => add({ productId: p.id, name: p.name, price: Number(p.price), imageUrl: p.imageUrl }, 1)} />
            ))}
          </div>
        </section>
      )}

      {/* Catalogo */}
      <section className="mx-auto max-w-7xl px-6 py-10 pb-24">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Mas vendidos
          </h2>
          <Link href="/store" className="text-sm text-white/60 hover:text-white">
            Ver todo &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {latest.map((p, i) => (
            <ProductCard key={p.id} p={p} i={i} onAdd={() => add({ productId: p.id, name: p.name, price: Number(p.price), imageUrl: p.imageUrl }, 1)} />
          ))}
        </div>
      </section>
    </main>
  );
}

function ProductCard({ p, i, onAdd }: { p: Product; i: number; onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: (i % 4) * 0.05 }}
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
        </div>
      </Link>
      <div className="p-5">
        <Link href={`/product/${p.id}`}>
          <h3 className="line-clamp-1 font-medium hover:underline">{p.name}</h3>
        </Link>
        <div className="mt-3 flex items-center justify-between">
          <div className="text-lg font-semibold">{Number(p.price).toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 })}</div>
          <button
            onClick={onAdd}
            disabled={p.stock <= 0}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-black transition hover:bg-zinc-200 disabled:opacity-30"
          >
            {p.stock <= 0 ? "Sin stock" : "Agregar"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
