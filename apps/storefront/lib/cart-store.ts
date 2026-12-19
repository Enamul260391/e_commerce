"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Coupon, Product } from "@repo/types";

export type CartLine = { product: Product; qty: number; size?: string; color?: string };

export const lineKey = (productId: string, size?: string, color?: string) => `${productId}:${size ?? ""}:${color ?? ""}`;

type CartState = {
  lines: CartLine[];
  coupon: Coupon | null;
  add: (product: Product, qty: number, size?: string, color?: string) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  setCoupon: (c: Coupon | null) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      coupon: null,
      add: (product, qty, size, color) =>
        set((s) => {
          const safeQty = Math.max(1, Math.min(99, Math.floor(qty) || 1));
          const k = lineKey(product.id, size, color);
          const exists = s.lines.some((l) => lineKey(l.product.id, l.size, l.color) === k);
          return {
            lines: exists
              ? s.lines.map((l) => (lineKey(l.product.id, l.size, l.color) === k ? { ...l, qty: Math.min(99, l.qty + safeQty) } : l))
              : [...s.lines, { product, qty: safeQty, size, color }],
          };
        }),
      setQty: (k, qty) =>
        set((s) => ({
          lines: s.lines.map((l) => (lineKey(l.product.id, l.size, l.color) === k ? { ...l, qty: Math.max(1, Math.min(99, Math.floor(qty) || 1)) } : l)),
        })),
      // A coupon only makes sense while there is something to discount. Clearing
      // it here prevents an old coupon silently re-applying on the next add.
      remove: (k) =>
        set((s) => {
          const lines = s.lines.filter((l) => lineKey(l.product.id, l.size, l.color) !== k);
          return lines.length === 0 ? { lines, coupon: null } : { lines };
        }),
      setCoupon: (coupon) => set({ coupon }),
      clear: () => set({ lines: [], coupon: null }),
    }),
    { name: "cart-v2", storage: createJSONStorage(() => localStorage) },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty * l.product.price.amount, 0);
