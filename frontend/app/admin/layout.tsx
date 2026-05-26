"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  Receipt,
  Search,
  Store,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Productos", icon: Package },
  { href: "/admin/orders", label: "Pedidos", icon: Receipt },
  { href: "/admin/ads", label: "Publicidad", icon: Megaphone },
  { href: "/admin/seo", label: "SEO", icon: Search },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, hydrated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login?next=" + (pathname || "/admin"));
    } else if (user.role !== "ADMIN") {
      router.replace("/");
    }
  }, [hydrated, user, router, pathname]);

  const onLogout = () => {
    logout();
    router.push("/");
  };

  // While hydrating, show a minimal shell instead of a blank page so the user
  // always sees something. The body has bg-black, so empty layouts look black.
  if (!hydrated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          <p className="text-sm text-white/60">Cargando admin…</p>
        </div>
      </div>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        <div className="max-w-sm rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
          <p className="text-sm text-white/80">
            Necesitas ser ADMIN para acceder.
          </p>
          <p className="mt-1 text-xs text-white/50">Redirigiendo…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-zinc-950 text-white">
      <aside className="hidden w-64 shrink-0 border-r border-white/5 bg-black p-5 md:flex md:flex-col">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-pink-500 text-xs font-bold">
            T
          </span>
          TechStore Admin
        </Link>

        <nav className="mt-8 flex-1 space-y-1">
          {NAV.map((n) => {
            const active =
              pathname === n.href ||
              (n.href !== "/admin" && (pathname?.startsWith(n.href) ?? false));
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/5 pt-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white"
          >
            <Store className="h-4 w-4" /> Ver tienda
          </Link>
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" /> Salir
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
          <div className="font-medium">{user.name || user.email}</div>
          <div className="mt-0.5 text-white/40">{user.email}</div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <div className="border-b border-white/5 bg-black/60 px-6 py-4 backdrop-blur md:hidden">
          <Link href="/" className="text-base font-semibold">
            TechStore Admin
          </Link>
        </div>
        {children}
      </main>
    </div>
  );
}
