"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Package } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type OrderItem = {
  id: string;
  productId: string;
  quantity: number;
  price: string | number;
  product: { name: string; imageUrl: string | null };
};
type Order = {
  id: string;
  total: string | number;
  status: string;
  createdAt: string;
  items: OrderItem[];
};

const statusStyles: Record<string, string> = {
  PAID: "bg-green-500/15 text-green-300",
  DELIVERED: "bg-green-500/15 text-green-300",
  SHIPPED: "bg-blue-500/15 text-blue-300",
  PENDING: "bg-amber-500/15 text-amber-300",
  CANCELLED: "bg-red-500/15 text-red-300",
};

const statusLabel: Record<string, string> = {
  PENDING: "Pendiente",
  PAID: "Pagada",
  SHIPPED: "Enviada",
  DELIVERED: "Entregada",
  CANCELLED: "Cancelada",
};

function fmt(p: string | number) {
  return Number(p).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}

export default function OrdersPage() {
  const { user, hydrated } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.push("/login?next=/orders");
      return;
    }
    api
      .get<Order[]>("/orders")
      .then((r) => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [hydrated, user, router]);

  return (
    <main className="min-h-screen bg-black">
      <Navbar />

      <section className="mx-auto max-w-5xl px-6 py-12">
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-semibold tracking-tight md:text-4xl"
        >
          Mis pedidos
        </motion.h1>

        {loading && (
          <div className="mt-8 text-white/40">Cargando pedidos...</div>
        )}

        {!loading && orders.length === 0 && (
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-white/40" />
            <p className="mt-4 text-white/60">Todavia no compraste nada.</p>
            <Link href="/store" className="mt-6 inline-block">
              <Button>Ver tienda</Button>
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {orders.map((o, i) => (
            <motion.article
              key={o.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
            >
              <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-white/50">
                    Pedido #{o.id.slice(0, 8)}
                  </div>
                  <div className="text-sm text-white/70">
                    {new Date(o.createdAt).toLocaleDateString("es-AR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    statusStyles[o.status] || "bg-white/10"
                  }`}
                >
                  {statusLabel[o.status] || o.status}
                </span>
              </header>

              <ul className="mt-5 space-y-3">
                {o.items.map((it) => (
                  <li key={it.id} className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                      {it.product?.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={it.product.imageUrl}
                          alt={it.product.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{it.product?.name}</div>
                      <div className="text-xs text-white/50">
                        {it.quantity} x {fmt(it.price)}
                      </div>
                    </div>
                    <div className="text-sm font-medium">
                      {fmt(Number(it.price) * it.quantity)}
                    </div>
                  </li>
                ))}
              </ul>

              <footer className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
                <span className="text-sm text-white/60">Total</span>
                <span className="text-lg font-semibold">{fmt(o.total)}</span>
              </footer>
            </motion.article>
          ))}
        </div>
      </section>
    </main>
  );
}
