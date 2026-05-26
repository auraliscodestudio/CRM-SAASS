"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Pencil,
  Search,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api";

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

type Issue = {
  severity: "error" | "warn" | "info";
  message: string;
};

const SITE_URL =
  typeof window !== "undefined"
    ? window.location.origin
    : "http://localhost:3000";

function auditProduct(p: Product): { score: number; issues: Issue[] } {
  const issues: Issue[] = [];
  let score = 100;

  // Name
  if (!p.name || p.name.length < 10) {
    issues.push({ severity: "warn", message: "Nombre muy corto (<10 chars)" });
    score -= 10;
  }
  if (p.name && p.name.length > 70) {
    issues.push({
      severity: "warn",
      message: `Nombre largo (${p.name.length}). Optimo: 50-60`,
    });
    score -= 5;
  }

  // Description
  if (!p.description || p.description.trim().length === 0) {
    issues.push({ severity: "error", message: "Falta descripcion" });
    score -= 30;
  } else if (p.description.length < 80) {
    issues.push({
      severity: "warn",
      message: `Descripcion corta (${p.description.length} chars). Minimo: 80`,
    });
    score -= 15;
  } else if (p.description.length > 320) {
    issues.push({
      severity: "info",
      message: `Descripcion larga (${p.description.length}). Meta optima: 150-160`,
    });
  }

  // Image
  if (!p.imageUrl) {
    issues.push({ severity: "error", message: "Sin imagen principal" });
    score -= 25;
  }

  // Category
  if (!p.category || p.category === "Otros") {
    issues.push({ severity: "warn", message: "Categoria generica 'Otros'" });
    score -= 10;
  }

  // Price
  if (Number(p.price) <= 0) {
    issues.push({ severity: "error", message: "Precio invalido" });
    score -= 20;
  }

  return { score: Math.max(0, score), issues };
}

function scoreColor(s: number) {
  if (s >= 85) return "text-green-300 bg-green-500/15";
  if (s >= 65) return "text-amber-300 bg-amber-500/15";
  return "text-red-300 bg-red-500/15";
}

export default function AdminSeo() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "issues">("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    api
      .get<Product[]>("/products")
      .then((r) => setProducts(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const audited = useMemo(
    () =>
      products.map((p) => ({
        ...p,
        ...auditProduct(p),
      })),
    [products],
  );

  const filtered = useMemo(() => {
    return audited
      .filter((p) => (filter === "issues" ? p.score < 100 : true))
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q.toLowerCase()) ||
          p.category.toLowerCase().includes(q.toLowerCase()),
      )
      .sort((a, b) => a.score - b.score);
  }, [audited, filter, q]);

  const stats = useMemo(() => {
    const total = audited.length;
    const avg = total > 0
      ? Math.round(audited.reduce((s, p) => s + p.score, 0) / total)
      : 0;
    const perfect = audited.filter((p) => p.score === 100).length;
    const errors = audited.reduce(
      (s, p) => s + p.issues.filter((i) => i.severity === "error").length,
      0,
    );
    const warnings = audited.reduce(
      (s, p) => s + p.issues.filter((i) => i.severity === "warn").length,
      0,
    );
    return { total, avg, perfect, errors, warnings };
  }, [audited]);

  return (
    <div className="px-6 py-8 md:px-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">SEO</h1>
        <p className="mt-1 text-sm text-white/60">
          Auditoria automatica de cada producto y estado de assets de SEO tecnico.
        </p>
      </div>

      {/* SEO health summary */}
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Stat
          label="Productos"
          value={stats.total}
          icon={FileText}
        />
        <Stat
          label="Score promedio"
          value={`${stats.avg}/100`}
          icon={CheckCircle2}
          tone={stats.avg >= 85 ? "good" : stats.avg >= 65 ? "warn" : "bad"}
        />
        <Stat
          label="Sin issues"
          value={stats.perfect}
          icon={CheckCircle2}
          tone="good"
        />
        <Stat
          label="Errores"
          value={stats.errors}
          icon={XCircle}
          tone={stats.errors > 0 ? "bad" : "neutral"}
        />
        <Stat
          label="Advertencias"
          value={stats.warnings}
          icon={AlertTriangle}
          tone={stats.warnings > 0 ? "warn" : "neutral"}
        />
      </div>

      {/* Technical SEO assets */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <AssetCard
          title="Sitemap.xml"
          href={`${SITE_URL}/sitemap.xml`}
          desc="Generado automaticamente con todos los productos y categorias. Se actualiza cada hora."
          icon={Globe}
        />
        <AssetCard
          title="robots.txt"
          href={`${SITE_URL}/robots.txt`}
          desc="Permite a Google indexar la tienda y bloquea rutas privadas (/admin, /cart, /orders)."
          icon={FileText}
        />
        <AssetCard
          title="JSON-LD Product"
          desc="Schema.org Product embebido en cada pagina de producto: nombre, precio, stock, categoria."
          icon={ImageIcon}
        />
      </div>

      {/* Filter + search */}
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold">Auditoria por producto</h2>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filter === "all"
                ? "bg-white text-black"
                : "bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilter("issues")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filter === "issues"
                ? "bg-white text-black"
                : "bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            Con issues
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar..."
              className="rounded-full border border-white/10 bg-white/5 py-1.5 pl-8 pr-3 text-xs outline-none placeholder:text-white/40 focus:border-white/30"
            />
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs text-white/40">
                <th className="px-6 py-3 font-medium">Producto</th>
                <th className="px-6 py-3 font-medium">Categoria</th>
                <th className="px-6 py-3 font-medium">Score</th>
                <th className="px-6 py-3 font-medium">Issues</th>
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
                    Todo limpio 🚀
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
                        <Link
                          href={`/product/${p.id}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs text-white/40 hover:text-white"
                        >
                          Ver pagina <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${scoreColor(
                        p.score,
                      )}`}
                    >
                      {p.score}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    {p.issues.length === 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-300">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Sin issues
                      </span>
                    ) : (
                      <div className="space-y-1">
                        {p.issues.slice(0, 3).map((iss, i) => (
                          <div
                            key={i}
                            className={`flex items-center gap-1.5 text-xs ${
                              iss.severity === "error"
                                ? "text-red-300"
                                : iss.severity === "warn"
                                ? "text-amber-300"
                                : "text-white/50"
                            }`}
                          >
                            {iss.severity === "error" ? (
                              <XCircle className="h-3 w-3 shrink-0" />
                            ) : iss.severity === "warn" ? (
                              <AlertTriangle className="h-3 w-3 shrink-0" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                            )}
                            <span>{iss.message}</span>
                          </div>
                        ))}
                        {p.issues.length > 3 && (
                          <div className="text-xs text-white/40">
                            +{p.issues.length - 3} mas
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10"
                    >
                      <Pencil className="h-3 w-3" /> Editar
                    </Link>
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
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | string;
  icon: any;
  tone?: "good" | "warn" | "bad" | "neutral";
}) {
  const color =
    tone === "good"
      ? "text-green-300"
      : tone === "warn"
      ? "text-amber-300"
      : tone === "bad"
      ? "text-red-300"
      : "text-white/60";
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white/60">{label}</span>
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <div className="mt-3 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function AssetCard({
  title,
  href,
  desc,
  icon: Icon,
}: {
  title: string;
  href?: string;
  desc: string;
  icon: any;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-white/60" />
          <span className="text-sm font-medium">{title}</span>
        </div>
        <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] font-semibold text-green-300">
          OK
        </span>
      </div>
      <p className="mt-3 text-xs text-white/60">{desc}</p>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-xs text-white/80 hover:text-white"
        >
          Abrir <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}
