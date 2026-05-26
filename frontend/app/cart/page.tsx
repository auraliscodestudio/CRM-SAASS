"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";

function formatPrice(n: number) {
  return n.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}

export default function CartPage() {
  const { items, hydrated, total, setQuantity, remove, clear } = useCart();
  const { user, hydrated: authHydrated } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = async () => {
    if (!user) {
      router.push("/login?next=/cart");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const order = await api.post<{ id: string }>("/orders", {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      });

      let mp: { init_point?: string; sandbox_init_point?: string } | null = null;
      try {
        const pref = await api.post<{
          init_point: string;
          sandbox_init_point: string;
        }>(`/payments/preference/${order.data.id}`);
        mp = pref.data;
      } catch {
        // MP not configured — just confirm order locally
      }

      clear();

      const url = mp?.init_point || mp?.sandbox_init_point;
      if (url) {
        window.location.href = url;
      } else {
        router.push(`/cart/success?order=${order.data.id}`);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "No se pudo procesar el pedido. Esta el backend corriendo?",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black">
      <Navbar />

      <section className="mx-auto max-w-4xl px-6 py-12">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-semibold tracking-tight md:text-4xl"
        >
          Tu carrito
        </motion.h1>

        {hydrated && items.length === 0 && (
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-xl">
            <p className="text-white/60">El carrito esta vacio.</p>
            <Link href="/store" className="mt-6 inline-block">
              <Button>Ver tienda</Button>
            </Link>
          </div>
        )}

        {hydrated && items.length > 0 && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <ul className="space-y-3">
              {items.map((i) => (
                <motion.li
                  key={i.productId}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-indigo-900 to-purple-900">
                    {i.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={i.imageUrl}
                        alt={i.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{i.name}</div>
                    <div className="mt-0.5 text-sm text-white/60">
                      {formatPrice(i.price)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
                    <button
                      onClick={() => setQuantity(i.productId, i.quantity - 1)}
                      className="rounded-full p-1.5 hover:bg-white/10"
                      aria-label="Disminuir"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-6 text-center text-sm font-medium">
                      {i.quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(i.productId, i.quantity + 1)}
                      className="rounded-full p-1.5 hover:bg-white/10"
                      aria-label="Aumentar"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => remove(i.productId)}
                    className="rounded-full p-2 text-white/40 hover:bg-red-500/10 hover:text-red-300"
                    aria-label="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.li>
              ))}
            </ul>

            <aside className="h-fit rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
              <h2 className="text-sm font-medium text-white/60">Resumen</h2>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-white/60">Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-white/60">Impuestos</span>
                <span className="text-white/40">incluidos</span>
              </div>
              <div className="my-5 h-px bg-white/10" />
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-white/60">Total</span>
                <span className="text-2xl font-semibold">
                  {formatPrice(total)}
                </span>
              </div>

              {authHydrated && !user && (
                <p className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/60">
                  Tenes que{" "}
                  <Link href="/login?next=/cart" className="underline">
                    iniciar sesion
                  </Link>{" "}
                  para finalizar la compra.
                </p>
              )}

              {error && (
                <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                  {error}
                </div>
              )}

              <Button
                onClick={checkout}
                disabled={loading}
                className="mt-6 w-full justify-center bg-gradient-to-r from-indigo-500 to-pink-500 text-white hover:opacity-90"
              >
                {loading ? "Procesando..." : "Pagar con Mercado Pago"}
              </Button>
              <button
                onClick={clear}
                className="mt-3 w-full text-center text-xs text-white/40 hover:text-white/70"
              >
                Vaciar carrito
              </button>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
