"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Minus, Plus, ShoppingCart, Truck, Shield, RotateCcw } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/lib/cart";

export type Product = {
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

export default function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const router = useRouter();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    add(
      {
        productId: product.id,
        name: product.name,
        price: Number(product.price),
        imageUrl: product.imageUrl,
      },
      qty,
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const buyNow = () => {
    handleAdd();
    router.push("/cart");
  };

  return (
    <main className="min-h-screen bg-black">
      <Navbar />

      <nav className="mx-auto max-w-7xl px-6 pt-8 text-sm text-white/50">
        <Link href="/" className="hover:text-white">Inicio</Link>
        <span className="mx-2">/</span>
        <Link
          href={`/store?category=${encodeURIComponent(product.category)}`}
          className="hover:text-white"
        >
          {product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-white/80">{product.name}</span>
      </nav>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950"
          >
            <div className="aspect-square">
              {product.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div className="text-xs font-medium uppercase tracking-wider text-white/50">
              {product.category}
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              {product.name}
            </h1>
            <div className="mt-4 text-4xl font-semibold">{fmt(product.price)}</div>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  product.stock > 0 ? "bg-green-400" : "bg-red-400"
                }`}
              />
              <span className="text-white/70">
                {product.stock > 0
                  ? `${product.stock} unidades disponibles`
                  : "Sin stock"}
              </span>
            </div>

            {product.description && (
              <p className="mt-6 leading-relaxed text-white/70">
                {product.description}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="rounded-full p-2 hover:bg-white/10"
                  aria-label="Disminuir"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center font-medium">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="rounded-full p-2 hover:bg-white/10"
                  aria-label="Aumentar"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                onClick={handleAdd}
                disabled={product.stock <= 0}
                className="gap-2"
                variant="outline"
              >
                {justAdded ? (
                  <><Check className="h-4 w-4" /> Agregado</>
                ) : (
                  <><ShoppingCart className="h-4 w-4" /> Agregar al carrito</>
                )}
              </Button>

              <Button
                onClick={buyNow}
                disabled={product.stock <= 0}
                className="bg-gradient-to-r from-indigo-500 to-pink-500 text-white hover:opacity-90"
              >
                Comprar ahora
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
              <Perk Icon={Truck} title="Envio gratis" desc="A todo el pais" />
              <Perk Icon={Shield} title="Garantia 12 meses" desc="Fabricante" />
              <Perk Icon={RotateCcw} title="30 dias" desc="Para cambios" />
            </div>
          </motion.div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Tambien te puede interesar
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-white/20 hover:bg-white/[0.07]"
              >
                <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-zinc-900 to-zinc-950">
                  {p.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="p-4">
                  <div className="line-clamp-1 text-sm font-medium">{p.name}</div>
                  <div className="mt-1 text-sm font-semibold">{fmt(p.price)}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function Perk({
  Icon,
  title,
  desc,
}: {
  Icon: any;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-white/50">{desc}</div>
      </div>
    </div>
  );
}
