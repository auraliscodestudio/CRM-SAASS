"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, ShoppingCart, User as UserIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/Button";

export default function Navbar({ transparent = false }: { transparent?: boolean }) {
  const { user, hydrated, logout } = useAuth();
  const { count } = useCart();
  const router = useRouter();
  const pathname = usePathname();

  const onLogout = () => {
    logout();
    router.push("/");
  };

  const linkCls = (href: string) =>
    `text-sm transition-colors ${
      pathname === href ? "text-white" : "text-white/60 hover:text-white"
    }`;

  const isAdmin = user?.role === "ADMIN";

  return (
    <header
      className={
        transparent
          ? "relative z-20"
          : "sticky top-0 z-30 border-b border-white/5 bg-black/70 backdrop-blur-xl"
      }
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-pink-500 text-xs font-bold">
            T
          </span>
          TechStore
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          <Link href="/" className={linkCls("/")}>Inicio</Link>
          <Link href="/store" className={linkCls("/store")}>Tienda</Link>
          {hydrated && user && !isAdmin && (
            <Link href="/orders" className={linkCls("/orders")}>Mis pedidos</Link>
          )}
          {hydrated && isAdmin && (
            <Link href="/admin" className={linkCls("/admin")}>
              <span className="inline-flex items-center gap-1.5">
                <LayoutDashboard className="h-3.5 w-3.5" /> Admin
              </span>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link href="/cart" className="relative rounded-full p-2 hover:bg-white/10">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1.5 text-[10px] font-semibold">
                {count}
              </span>
            )}
          </Link>

          {!hydrated ? null : user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 md:flex">
                <UserIcon className="h-4 w-4 text-white/60" />
                <span className="text-sm text-white/80">
                  {user.name || user.email}
                </span>
                {isAdmin && (
                  <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                    ADMIN
                  </span>
                )}
              </div>
              <Button variant="ghost" onClick={onLogout} className="px-3">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link href="/register">
                <Button>Crear cuenta</Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
