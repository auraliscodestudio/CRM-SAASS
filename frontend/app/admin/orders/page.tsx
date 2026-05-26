"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";

type OrderItem = {
  id: string;
  quantity: number;
  price: string | number;
};
type Order = {
  id: string;
  total: string | number;
  status: string;
  createdAt: string;
  userId: string;
  user?: { id: string; email: string; name: string | null };
  items: OrderItem[];
};

const STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

const statusStyles: Record<string, string> = {
  PAID: "bg-green-500/15 text-green-300 border-green-500/30",
  DELIVERED: "bg-green-500/15 text-green-300 border-green-500/30",
  SHIPPED: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  CANCELLED: "bg-red-500/15 text-red-300 border-red-500/30",
};

function fmt(p: string | number) {
  return Number(p).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api
      .get<Order[]>("/orders")
      .then((r) => setOrders(r.data))
      .catch((e) =>
        setError(e?.response?.data?.message || "Error cargando pedidos"),
      )
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(
    () => (filter === "ALL" ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter],
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: orders.length };
    for (const s of STATUSES) map[s] = orders.filter((o) => o.status === s).length;
    return map;
  }, [orders]);

  const changeStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await api.patch(`/orders/${id}/status`, { status });
      setOrders((curr) =>
        curr.map((o) => (o.id === id ? { ...o, status } : o)),
      );
    } catch (e: any) {
      alert(e?.response?.data?.message || "No se pudo actualizar");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="px-6 py-8 md:px-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Pedidos
        </h1>
        <p className="mt-1 text-sm text-white/60">
          Gestiona los pedidos de tus clientes.
        </p>
      </div>

      {/* Filtros por estado */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Chip
          active={filter === "ALL"}
          onClick={() => setFilter("ALL")}
          count={counts["ALL"] || 0}
          label="Todos"
        />
        {STATUSES.map((s) => (
          <Chip
            key={s}
            active={filter === s}
            onClick={() => setFilter(s)}
            count={counts[s] || 0}
            label={s}
            tone={statusStyles[s]}
          />
        ))}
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
                <th className="px-6 py-3 font-medium">Pedido</th>
                <th className="px-6 py-3 font-medium">Cliente</th>
                <th className="px-6 py-3 font-medium">Items</th>
                <th className="px-6 py-3 font-medium">Fecha</th>
                <th className="px-6 py-3 font-medium">Estado</th>
                <th className="px-6 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-white/40">
                    Cargando...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-white/40">
                    Sin pedidos.
                  </td>
                </tr>
              )}
              {filtered.map((o) => (
                <tr
                  key={o.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-3 font-mono text-xs text-white/60">
                    #{o.id.slice(0, 8)}
                  </td>
                  <td className="px-6 py-3">
                    <div className="font-medium">
                      {o.user?.name || o.user?.email || o.userId.slice(0, 8)}
                    </div>
                    {o.user?.email && (
                      <div className="text-xs text-white/40">{o.user.email}</div>
                    )}
                  </td>
                  <td className="px-6 py-3 text-white/70">{o.items.length}</td>
                  <td className="px-6 py-3 text-white/70">
                    {new Date(o.createdAt).toLocaleDateString("es-AR")}
                  </td>
                  <td className="px-6 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => changeStatus(o.id, e.target.value)}
                      disabled={updating === o.id}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium outline-none transition disabled:opacity-50 ${
                        statusStyles[o.status] || "border-white/20 bg-white/10"
                      }`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-zinc-900 text-white">
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-3 text-right font-medium">
                    {fmt(o.total)}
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

function Chip({
  active,
  onClick,
  count,
  label,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  label: string;
  tone?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "border-white bg-white text-black"
          : tone
          ? `${tone} hover:opacity-80`
          : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
      }`}
    >
      {label}
      <span
        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
          active ? "bg-black/10" : "bg-white/10"
        }`}
      >
        {count}
      </span>
    </button>
  );
}
