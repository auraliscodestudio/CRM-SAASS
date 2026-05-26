"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  DollarSign,
  Megaphone,
  Package,
  Receipt,
  ShoppingBag,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";

type Summary = {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  revenue: number;
  revenueLast7: number;
  revenueDeltaPct: number;
  ordersLast7: number;
  ordersDeltaPct: number;
  aov: number;
  inventoryValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  newCustomersLast7: number;
  adSpendLast7: number;
  roasLast7: number;
  cacLast7: number;
};
type RevenuePoint = { date: string; revenue: number; orders: number; spend: number };
type TopProduct = { productId: string; name: string; units: number; revenue: number };
type RecentOrder = {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  customer: string;
  itemCount: number;
  firstItem: string;
};
type CategorySale = { category: string; revenue: number; units: number };
type BestCustomer = {
  userId: string;
  name: string;
  email: string;
  orders: number;
  revenue: number;
};

function fmtMoney(n: number) {
  return Number(n).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}
function fmtDay(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

const statusStyles: Record<string, string> = {
  PAID: "bg-green-500/15 text-green-300",
  DELIVERED: "bg-green-500/15 text-green-300",
  SHIPPED: "bg-blue-500/15 text-blue-300",
  PENDING: "bg-amber-500/15 text-amber-300",
  CANCELLED: "bg-red-500/15 text-red-300",
};

const PIE_COLORS = ["#a78bfa", "#f472b6", "#60a5fa", "#fbbf24", "#34d399", "#fb7185", "#94a3b8"];

export default function AdminDashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [revenue, setRevenue] = useState<RevenuePoint[]>([]);
  const [top, setTop] = useState<TopProduct[]>([]);
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [byCategory, setByCategory] = useState<CategorySale[]>([]);
  const [customers, setCustomers] = useState<BestCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      api.get<Summary>("/metrics"),
      api.get<RevenuePoint[]>("/metrics/revenue?days=14"),
      api.get<TopProduct[]>("/metrics/top-products"),
      api.get<RecentOrder[]>("/metrics/recent-orders"),
      api.get<CategorySale[]>("/metrics/sales-by-category?days=30"),
      api.get<BestCustomer[]>("/metrics/best-customers"),
    ]).then((results) => {
      if (cancelled) return;
      const [s, r, t, o, c, bc] = results;
      if (s.status === "fulfilled") setSummary(s.value.data);
      if (r.status === "fulfilled") setRevenue(r.value.data);
      if (t.status === "fulfilled") setTop(t.value.data);
      if (o.status === "fulfilled") setOrders(o.value.data);
      if (c.status === "fulfilled") setByCategory(c.value.data);
      if (bc.status === "fulfilled") setCustomers(bc.value.data);

      const failed = results.filter((x) => x.status === "rejected");
      if (failed.length === results.length) {
        setError("No se pudo cargar el dashboard. Esta el backend corriendo?");
      } else if (failed.length > 0) {
        setError(
          `${failed.length} de ${results.length} paneles no cargaron. Revisa la consola.`,
        );
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const businessKpis = summary
    ? [
        {
          title: "Ingresos totales",
          value: fmtMoney(summary.revenue),
          icon: DollarSign,
          delta: summary.revenueDeltaPct,
          sub: `${fmtMoney(summary.revenueLast7)} en 7d`,
        },
        {
          title: "Pedidos",
          value: summary.totalOrders.toLocaleString("es-AR"),
          icon: ShoppingBag,
          delta: summary.ordersDeltaPct,
          sub: `${summary.ordersLast7} en 7d`,
        },
        {
          title: "Ticket promedio",
          value: fmtMoney(summary.aov),
          icon: Receipt,
          sub: "por pedido pagado",
        },
        {
          title: "Productos",
          value: summary.totalProducts.toLocaleString("es-AR"),
          icon: Package,
          sub: `${summary.outOfStockCount} sin stock, ${summary.lowStockCount} bajos`,
          tone: summary.outOfStockCount > 0 ? "warn" : "neutral",
        },
      ]
    : [];

  const opsKpis = summary
    ? [
        {
          title: "Valor de inventario",
          value: fmtMoney(summary.inventoryValue),
          icon: Boxes,
          sub: "stock x precio",
        },
        {
          title: "ROAS (7d)",
          value: summary.adSpendLast7 > 0 ? `${summary.roasLast7.toFixed(2)}x` : "—",
          icon: TrendingUp,
          sub:
            summary.adSpendLast7 > 0
              ? `${fmtMoney(summary.adSpendLast7)} gastados`
              : "Sin ad spend",
          tone:
            summary.roasLast7 >= 2
              ? "good"
              : summary.roasLast7 < 1 && summary.adSpendLast7 > 0
              ? "bad"
              : "neutral",
        },
        {
          title: "CAC (7d)",
          value:
            summary.adSpendLast7 > 0 && summary.newCustomersLast7 > 0
              ? fmtMoney(summary.cacLast7)
              : "—",
          icon: Megaphone,
          sub: `${summary.newCustomersLast7} clientes nuevos`,
        },
        {
          title: "Clientes",
          value: summary.totalUsers.toLocaleString("es-AR"),
          icon: Users,
          sub: `+${summary.newCustomersLast7} en 7d`,
        },
      ]
    : [];

  return (
    <div className="px-6 py-8 md:px-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-white/60">
          Indicadores en tiempo real de tu negocio.
        </p>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {(summary?.outOfStockCount ?? 0) > 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
          <UserPlus className="h-4 w-4 text-amber-300" />
          <span className="text-amber-200">
            {summary?.outOfStockCount} producto(s) sin stock.{" "}
            <a href="/admin/products" className="underline">
              Revisar inventario
            </a>
          </span>
        </div>
      )}

      {/* KPIs Negocio */}
      <div className="mt-8">
        <div className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">
          Negocio
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {(loading ? Array.from({ length: 4 }) : businessKpis).map((k: any, i) => (
            <Kpi key={i} k={k} loading={loading} i={i} />
          ))}
        </div>
      </div>

      {/* KPIs Marketing/Ops */}
      <div className="mt-6">
        <div className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">
          Marketing & operaciones
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {(loading ? Array.from({ length: 4 }) : opsKpis).map((k: any, i) => (
            <Kpi key={i} k={k} loading={loading} i={i + 4} />
          ))}
        </div>
      </div>

      {/* Revenue + spend chart */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
      >
        <div className="flex items-baseline justify-between">
          <div>
            <h2 className="text-base font-semibold">Ingresos vs Inversion (14 dias)</h2>
            <p className="text-xs text-white/50">
              Solo pedidos pagados, enviados o entregados
            </p>
          </div>
          <div className="flex gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-violet-400" /> Ingresos
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-pink-400" /> Inversion ads
            </span>
          </div>
        </div>
        <div className="mt-6 h-72 w-full">
          {revenue.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f472b6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#f472b6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={fmtDay}
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.4)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) =>
                    v >= 1_000_000
                      ? `${(v / 1_000_000).toFixed(1)}M`
                      : v >= 1000
                      ? `${Math.round(v / 1000)}k`
                      : String(v)
                  }
                />
                <Tooltip
                  contentStyle={{
                    background: "rgba(10,10,15,0.95)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 12,
                    color: "#fff",
                    fontSize: 12,
                  }}
                  formatter={(v) => fmtMoney(Number(v))}
                  labelFormatter={(l) => fmtDay(String(l))}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  fill="url(#gRev)"
                  name="Ingresos"
                />
                <Area
                  type="monotone"
                  dataKey="spend"
                  stroke="#f472b6"
                  strokeWidth={2}
                  fill="url(#gSpend)"
                  name="Inversion"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-white/40">
              {loading ? "Cargando..." : "Sin datos."}
            </div>
          )}
        </div>
      </motion.div>

      {/* Top products + recent orders */}
      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl lg:col-span-2">
          <h2 className="text-base font-semibold">Top productos</h2>
          <p className="text-xs text-white/50">Por unidades vendidas</p>
          <ul className="mt-5 space-y-3">
            {top.length === 0 && !loading && (
              <li className="text-sm text-white/40">Sin datos.</li>
            )}
            {top.map((p, i) => {
              const maxUnits = Math.max(...top.map((x) => x.units), 1);
              const pct = (p.units / maxUnits) * 100;
              return (
                <li key={p.productId}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[10px] font-semibold">
                        {i + 1}
                      </span>
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="text-white/60">{p.units} u</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-pink-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl lg:col-span-3">
          <div className="border-b border-white/5 p-6 pb-4">
            <h2 className="text-base font-semibold">Pedidos recientes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs text-white/40">
                  <th className="px-6 py-3 font-medium">Cliente</th>
                  <th className="px-6 py-3 font-medium">Producto</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 && !loading && (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-white/40">
                      Sin pedidos.
                    </td>
                  </tr>
                )}
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                    <td className="px-6 py-4">
                      <div className="font-medium">{o.customer}</div>
                      <div className="text-xs text-white/40">
                        {new Date(o.createdAt).toLocaleDateString("es-AR")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="truncate">{o.firstItem}</div>
                      {o.itemCount > 1 && (
                        <div className="text-xs text-white/40">+{o.itemCount - 1} mas</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          statusStyles[o.status] || "bg-white/10 text-white/70"
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium">{fmtMoney(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Sales by category + best customers */}
      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl lg:col-span-2">
          <h2 className="text-base font-semibold">Ventas por categoria</h2>
          <p className="text-xs text-white/50">Ultimos 30 dias</p>
          <div className="mt-4 grid items-center gap-4 md:grid-cols-2">
            <div className="h-48">
              {byCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={byCategory}
                      dataKey="revenue"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={70}
                      paddingAngle={2}
                    >
                      {byCategory.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,10,15,0.95)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 12,
                        color: "#fff",
                        fontSize: 12,
                      }}
                      formatter={(v) => fmtMoney(Number(v))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-white/40">
                  Sin datos
                </div>
              )}
            </div>
            <ul className="space-y-2">
              {byCategory.map((c, i) => (
                <li key={c.category} className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                    />
                    <span className="truncate">{c.category}</span>
                  </span>
                  <span className="text-white/70">{fmtMoney(c.revenue)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl lg:col-span-3">
          <div className="border-b border-white/5 p-6 pb-4">
            <h2 className="text-base font-semibold">Mejores clientes</h2>
            <p className="text-xs text-white/50">Por facturacion historica</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs text-white/40">
                  <th className="px-6 py-3 font-medium">Cliente</th>
                  <th className="px-6 py-3 text-right font-medium">Pedidos</th>
                  <th className="px-6 py-3 text-right font-medium">Facturado</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 && !loading && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-white/40">
                      Sin clientes.
                    </td>
                  </tr>
                )}
                {customers.map((c) => (
                  <tr key={c.userId} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                    <td className="px-6 py-3">
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-white/40">{c.email}</div>
                    </td>
                    <td className="px-6 py-3 text-right">{c.orders}</td>
                    <td className="px-6 py-3 text-right font-medium">{fmtMoney(c.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ k, loading, i }: { k: any; loading: boolean; i: number }) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="space-y-3">
          <div className="h-3 w-20 rounded bg-white/10" />
          <div className="h-7 w-32 rounded bg-white/10" />
        </div>
      </div>
    );
  }
  const Icon = k.icon;
  const toneColor =
    k.tone === "good"
      ? "text-green-300"
      : k.tone === "bad"
      ? "text-red-300"
      : k.tone === "warn"
      ? "text-amber-300"
      : "text-white/40";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: i * 0.03 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white/60">{k.title}</span>
        <Icon className={`h-4 w-4 ${toneColor}`} />
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
        {k.value}
      </div>
      <div className="mt-1.5 flex items-center gap-2 text-xs">
        {k.delta !== undefined && k.delta !== null && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium ${
              k.delta >= 0
                ? "bg-green-500/15 text-green-300"
                : "bg-red-500/15 text-red-300"
            }`}
          >
            {k.delta >= 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(k.delta)}%
          </span>
        )}
        {k.sub && <span className="text-white/40">{k.sub}</span>}
      </div>
    </motion.div>
  );
}
