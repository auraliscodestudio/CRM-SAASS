"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { api } from "./api";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
};

const CART_KEY = "crm_cart";
const TOKEN_KEY = "crm_token";
const EVENT = "crm-cart-change";

function read(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

function write(items: CartItem[]) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

function isAuthed(): boolean {
  if (typeof window === "undefined") return false;
  return !!window.localStorage.getItem(TOKEN_KEY);
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setItems(read());
    setHydrated(true);
    const onChange = () => setItems(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  // Debounced sync to backend (only if user is logged in).
  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthed()) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      const payload = items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      }));
      api
        .put("/cart", { items: payload })
        .catch(() => {
          // Network failure: keep local cart. Will resync on next change.
        });
    }, 800);
    return () => {
      if (syncTimer.current) clearTimeout(syncTimer.current);
    };
  }, [items, hydrated]);

  const add = useCallback(
    (item: Omit<CartItem, "quantity">, qty = 1) => {
      const current = read();
      const idx = current.findIndex((i) => i.productId === item.productId);
      if (idx >= 0) {
        current[idx].quantity += qty;
      } else {
        current.push({ ...item, quantity: qty });
      }
      write(current);
    },
    [],
  );

  const setQuantity = useCallback((productId: string, qty: number) => {
    const current = read();
    const idx = current.findIndex((i) => i.productId === productId);
    if (idx < 0) return;
    if (qty <= 0) {
      current.splice(idx, 1);
    } else {
      current[idx].quantity = qty;
    }
    write(current);
  }, []);

  const remove = useCallback((productId: string) => {
    write(read().filter((i) => i.productId !== productId));
  }, []);

  const clear = useCallback(() => {
    write([]);
    if (isAuthed()) {
      api.delete("/cart").catch(() => {});
    }
  }, []);

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return { items, hydrated, add, setQuantity, remove, clear, total, count };
}
