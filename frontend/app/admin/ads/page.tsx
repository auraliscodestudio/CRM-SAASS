"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  MousePointerClick,
  Plus,
  Target,
  TrendingUp,
  Trash2,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";

type Summary = {
  days: number;
  totalSpend: number;
  spendDeltaPct: number;
  totalRevenue: number;
  roas: number;
  cac: number;
  clicks: number;
  impressions: number;
  conversions: number;
  ctr: number;
  cvr: number;
  newCustomers: number;
  ordersInPeriod: number;
  byChannel: { channel: string; spend: number; clicks: number; conversions: number }[];
  daily: { date: string; spend: number; clicks: number }[];
};

type RevenuePoint = { date: string; revenue: number; orders: number; spend: number };

type AdEntry = {
  id: string;
  channel: string;
  campaign: string | null;
  spend: string | number;
  clicks: number;
  impressions: number;
  conversions: number;
  date: string;
  notes: string | null;
  createdAt: string;
};

const CHANNELS = ["Google Ads", "Meta Ads", "TikTok Ads", "X Ads", "Other"];
const CHANNEL_COLORS: Record<string, string> = {
  "Google Ads": "#4285F4",
  "Meta Ads": "#1877F2",
  "TikTok Ads": "#FF0050",
  "X Ads": "#a78bfa",
  Other: "#71717a",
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

export default function AdminAds() {
  const [days, setDays] = useState(30);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [revenueRow, setRevenueRow] = useState<RevenuePoint[]>([]);
  const [entries, setEntries] = useState<AdEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.allSettled([
      api.get<Summary>(`/ads/summary?days=${days}`),
      api.get<RevenuePoint[]>(`/metrics/revenue?days=${days}`),
      api.get<AdEntry[]>("/ads"),
    ]).then((results) => {
      const [s, r, e] = results;
      if (s.status === "fulfilled") setSummary(s.value.data);
      if (r.status === "fulfilled") setRevenueRow(r.value.data);
      if (e.status === "fulfilled") setEntries(e.value.data);
      setLoading(false);
    });
  };

  useEffect(load, [days]);

  const onDelete = async (id: string) => {
    if (!confirm("Borrar este registro?")) return;
    try {
      await api.delete(`/ads/${id}`);
      setEntries((c) => c.filter((e) => e.id !== id));
      load();
    } catch (e: any) {
      alert(e?.response?.data?.message || "No se pudo borrar");
    }
  };

  const merged = revenueRow.map((r) => ({
    date: r.date,
    spend: r.spend,
    revenue: r.revenue,
  }));

  return (
    <div className="px-6 py-8 md:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Gastos en publicidad
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Trackeo de inversion publicitaria por canal y campaña, con ROAS y CAC.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/30"
          >
            <option value="7">Ultimos 7 dias</option>
            <option value="14">Ultimos 14 dias</option>
            <option value="30">Ultimos 30 dias</option>
            <option value="60">Ultimos 60 dias</option>
            <option value="90">Ultimos 90 dias</option>
          </select>
          <Button onClick={() => setShowForm((s) => !s)} className="gap-2">
            <Plus className="h-4 w-4" />
            {showForm ? "Cerrar" : "Nuevo registro"}
          </Button>
        </div>
      </div>

      {showForm && (
        <AdSpendForm
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}

      {/* KPIs */}
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <Kpi
          title="Gasto"
          value={fmtMoney(summary?.totalSpend ?? 0)}
          icon={Wallet}
          delta={summary?.spendDeltaPct}
        />
        <Kpi
          title="ROAS"
          value={summary ? `${summary.roas.toFixed(2)}x` : "—"}
          icon={TrendingUp}
          tone={
            summary && summary.roas >= 2
              ? "good"
              : summary && summary.roas < 1
              ? "bad"
              : "neutral"
          }
        />
        <Kpi
          title="CAC"
          value={summary ? fmtMoney(summary.cac) : "—"}
          icon={Target}
          sub={`${summary?.newCustomers ?? 0} clientes nuevos`}
        />
        <Kpi
          title="Impresiones"
          value={(summary?.impressions ?? 0).toLocaleString("es-AR")}
          icon={Eye}
        />
        <Kpi
          title="Clicks (CTR)"
          value={(summary?.clicks ?? 0).toLocaleString("es-AR")}
          icon={MousePointerClick}
          sub={`CTR ${summary?.ctr ?? 0}%`}
        />
        <Kpi
          title="Conversiones"
          value={(summary?.conversions ?? 0).toLocaleString("es-AR")}
          icon={Target}
          sub={`CVR ${summary?.cvr ?? 0}%`}
        />
      </div>

      {/* Spend vs Revenue chart */}
      <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
        <div className="flex items-baseline justify-between">
          <div>
            <h2 className="text-base font-semibold">Inversion vs Ingresos</h2>
            <p className="text-xs text-white/50">
              Compara cuanto invertiste contra cuanto facturaste por dia.
            </p>
          </div>
          <Legend2 />
        </div>
        <div className="mt-6 h-72 w-full">
          {merged.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={merged} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
                <Line
                  type="monotone"
                  dataKey="spend"
                  name="Inversion"
                  stroke="#f472b6"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Ingresos"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-white/40">
              {loading ? "Cargando..." : "Sin datos."}
            </div>
          )}
        </div>
      </div>

      {/* By channel + recent entries */}
      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl lg:col-span-2">
          <h2 className="text-base font-semibold">Inversion por canal</h2>
          <p className="text-xs text-white/50">{days} dias</p>
          <div className="mt-6 h-56">
            {summary && summary.byChannel.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.byChannel}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                  <XAxis
                    type="number"
                    stroke="rgba(255,255,255,0.4)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="channel"
                    stroke="rgba(255,255,255,0.6)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={90}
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
                  />
                  <Bar dataKey="spend" radius={[0, 6, 6, 0]}>
                    {summary.byChannel.map((c) => (
                      <Cell
                        key={c.channel}
                        fill={CHANNEL_COLORS[c.channel] || "#a78bfa"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-white/40">
                Sin datos
              </div>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl lg:col-span-3">
          <div className="flex items-center justify-between border-b border-white/5 p-6 pb-4">
            <h2 className="text-base font-semibold">Registros recientes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs text-white/40">
                  <th className="px-6 py-3 font-medium">Fecha</th>
                  <th className="px-6 py-3 font-medium">Canal</th>
                  <th className="px-6 py-3 font-medium">Campaña</th>
                  <th className="px-6 py-3 text-right font-medium">Clicks</th>
                  <th className="px-6 py-3 text-right font-medium">Gasto</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 && !loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-white/40"
                    >
                      Sin registros.
                    </td>
                  </tr>
                )}
                {entries.slice(0, 12).map((e) => (
                  <tr
                    key={e.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                  >
                    <td className="px-6 py-3 text-white/70">
                      {new Date(e.date).toLocaleDateString("es-AR")}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
                        style={{
                          background: `${CHANNEL_COLORS[e.channel] || "#a78bfa"}20`,
                          color: CHANNEL_COLORS[e.channel] || "#a78bfa",
                        }}
                      >
                        {e.channel}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-white/70">
                      {e.campaign || "—"}
                    </td>
                    <td className="px-6 py-3 text-right text-white/70">
                      {e.clicks.toLocaleString("es-AR")}
                    </td>
                    <td className="px-6 py-3 text-right font-medium">
                      {fmtMoney(Number(e.spend))}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        onClick={() => onDelete(e.id)}
                        className="rounded-lg p-1.5 text-white/40 hover:bg-red-500/10 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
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

function Kpi({
  title,
  value,
  icon: Icon,
  delta,
  sub,
  tone,
}: {
  title: string;
  value: string;
  icon: any;
  delta?: number;
  sub?: string;
  tone?: "good" | "bad" | "neutral";
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white/60">{title}</span>
        <Icon
          className={`h-4 w-4 ${
            tone === "good"
              ? "text-green-400"
              : tone === "bad"
              ? "text-red-400"
              : "text-white/40"
          }`}
        />
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1.5 flex items-center gap-2 text-xs text-white/40">
        {delta !== undefined && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium ${
              delta >= 0
                ? "bg-green-500/15 text-green-300"
                : "bg-red-500/15 text-red-300"
            }`}
          >
            {delta >= 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(delta)}%
          </span>
        )}
        {sub && <span>{sub}</span>}
      </div>
    </div>
  );
}

function Legend2() {
  return (
    <div className="flex gap-4 text-xs">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-pink-400" /> Inversion
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-violet-400" /> Ingresos
      </span>
    </div>
  );
}

function AdSpendForm({ onSaved }: { onSaved: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const [channel, setChannel] = useState(CHANNELS[0]);
  const [campaign, setCampaign] = useState("");
  const [spend, setSpend] = useState("");
  const [clicks, setClicks] = useState("");
  const [impressions, setImpressions] = useState("");
  const [conversions, setConversions] = useState("");
  const [date, setDate] = useState(today);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!spend || Number(spend) <= 0) {
      setError("Ingresa un monto valido");
      return;
    }
    setLoading(true);
    try {
      await api.post("/ads", {
        channel,
        campaign: campaign || undefined,
        spend: Number(spend),
        clicks: Number(clicks) || 0,
        impressions: Number(impressions) || 0,
        conversions: Number(conversions) || 0,
        date,
      });
      onSaved();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={submit}
      className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl md:grid-cols-3 lg:grid-cols-6"
    >
      <div className="md:col-span-1">
        <Label>Canal</Label>
        <select
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-white/40"
        >
          {CHANNELS.map((c) => (
            <option key={c} value={c} className="bg-zinc-900">
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="md:col-span-2">
        <Label>Campaña (opcional)</Label>
        <Input
          value={campaign}
          onChange={(e) => setCampaign(e.target.value)}
          placeholder="Search - iPhone"
          className="mt-1.5"
        />
      </div>
      <div>
        <Label>Fecha</Label>
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <Label>Gasto (ARS)</Label>
        <Input
          type="number"
          min="0"
          step="100"
          value={spend}
          onChange={(e) => setSpend(e.target.value)}
          required
          className="mt-1.5"
        />
      </div>
      <div>
        <Label>Clicks</Label>
        <Input
          type="number"
          min="0"
          value={clicks}
          onChange={(e) => setClicks(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <Label>Impresiones</Label>
        <Input
          type="number"
          min="0"
          value={impressions}
          onChange={(e) => setImpressions(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <Label>Conversiones</Label>
        <Input
          type="number"
          min="0"
          value={conversions}
          onChange={(e) => setConversions(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div className="md:col-span-3 lg:col-span-6">
        {error && (
          <div className="mb-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? "Guardando..." : "Guardar registro"}
        </Button>
      </div>
    </motion.form>
  );
}
