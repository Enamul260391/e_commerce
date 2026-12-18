"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Coupon, Product } from "@repo/types";

export type CartLine = { product: Product; qty: number; size?: string };

export const lineKey = (productId: string, size?: string) => `${productId}:${size ?? ""}`;

type CartState = {
  lines: CartLine[];
  coupon: Coupon | null;
  add: (product: Product, qty: number, size?: string) => void;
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
      add: (product, qty, size) =>
        set((s) => {
          const k = lineKey(product.id, size);
          const exists = s.lines.some((l) => lineKey(l.product.id, l.size) === k);
          return {
            lines: exists
              ? s.lines.map((l) => (lineKey(l.product.id, l.size) === k ? { ...l, qty: Math.min(99, l.qty + qty) } : l))
              : [...s.lines, { product, qty, size }],
          };
        }),
      setQty: (k, qty) =>
        set((s) => ({
          lines: s.lines.map((l) => (lineKey(l.product.id, l.size) === k ? { ...l, qty: Math.max(1, Math.min(99, qty)) } : l)),
        })),
      remove: (k) => set((s) => ({ lines: s.lines.filter((l) => lineKey(l.product.id, l.size) !== k) })),
      setCoupon: (coupon) => set({ coupon }),
      clear: () => set({ lines: [], coupon: null }),
    }),
    { name: "cart-v1", storage: createJSONStorage(() => localStorage) },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty * l.product.price.amount, 0);
