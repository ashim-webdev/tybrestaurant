"use client";
/**
 * CART — what the visitor has picked, kept in localStorage so it survives
 * reloads and coming back later. Wraps the whole app (layout.tsx).
 *
 * Lines are keyed by category + item slug, since the same name can appear in
 * two categories (e.g. "Chicken & 2 Sausage" as a shawarma and as a meal).
 *
 * `pulse` counts arrivals: the cart button watches it to do its little bump
 * when a flying dish lands.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Item } from "@/lib/menu";

export type CartLine = {
  key: string;
  category: string; // category title, shown in the cart
  name: string;
  price: number;
  unit?: string;
  image: string;
  qty: number;
};

type NewLine = Omit<CartLine, "key" | "qty"> & { categorySlug: string; slug: string };

/** The dish whose details panel is open. */
export type Detail = { item: Item; category: { slug: string; title: string }; kicker: string; tone: "lilac" | "saffron" };

type Cart = {
  /** False until the saved cart has been read from localStorage. */
  ready: boolean;
  lines: CartLine[];
  count: number;
  total: number;
  add: (line: NewLine, qty?: number) => void;
  qtyOf: (categorySlug: string, slug: string) => number;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  pulse: number;
  landed: () => void;
  detail: Detail | null;
  showDetail: (d: Detail | null) => void;
};

const CartContext = createContext<Cart | null>(null);
const STORAGE_KEY = "tyb_cart_v1";
const MAX_QTY = 50;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [detail, showDetail] = useState<Detail | null>(null);

  // Load once on the client, then save on every change.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) setLines(saved.filter((l) => l && typeof l.key === "string" && l.qty > 0));
    } catch {
      /* ignore a corrupt cart */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  const add = useCallback((l: NewLine, qty = 1) => {
    const key = `${l.categorySlug}/${l.slug}`;
    setLines((prev) => {
      const found = prev.find((p) => p.key === key);
      if (found) return prev.map((p) => (p.key === key ? { ...p, qty: Math.min(MAX_QTY, p.qty + qty) } : p));
      const { categorySlug: _c, slug: _s, ...rest } = l;
      return [...prev, { ...rest, key, qty: Math.min(MAX_QTY, qty) }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((p) => p.key !== key) : prev.map((p) => (p.key === key ? { ...p, qty: Math.min(MAX_QTY, qty) } : p)),
    );
  }, []);

  const value = useMemo<Cart>(
    () => ({
      ready: loaded,
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.price, 0),
      add,
      qtyOf: (categorySlug, slug) => lines.find((l) => l.key === `${categorySlug}/${slug}`)?.qty ?? 0,
      setQty,
      remove: (key) => setLines((prev) => prev.filter((p) => p.key !== key)),
      clear: () => setLines([]),
      open,
      setOpen,
      pulse,
      landed: () => setPulse((p) => p + 1),
      detail,
      showDetail,
    }),
    [loaded, lines, add, setQty, open, pulse, detail],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/** The cart, or null outside the provider (e.g. the admin's card preview). */
export function useCart() {
  return useContext(CartContext);
}
