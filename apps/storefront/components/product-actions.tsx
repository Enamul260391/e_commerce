"use client";
import { useEffect, useState } from "react";
import { Heart, Minus, Plus } from "lucide-react";
import type { Product } from "@repo/types";
import { useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";
import { formatBDT } from "@repo/api-client";
import { Button } from "@repo/ui";

export function ProductActions({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const [size, setSize] = useState<string | undefined>(product.sizes?.[0]);
  const [qty, setQty] = useState(1);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // localStorage is unknown on the server: render "not wished" until mounted to avoid hydration mismatch.
  const wished = mounted && useWishlist.getState().ids.includes(product.id);
  useWishlist((s) => s.ids); // subscribe so the UI updates on toggle
  const toggleWish = useWishlist((s) => s.toggle);
  const [added, setAdded] = useState(false);
  const canBuy = product.inStock && (!product.sizes || Boolean(size));

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(t);
  }, [added]);

  const label = !product.inStock ? "স্টক শেষ" : !canBuy ? "সাইজ বাছাই করুন" : added ? "কার্টে যোগ হয়েছে ✓" : "কার্টে যোগ করুন";

  function handleAdd() {
    add(product, qty, size);
    setAdded(true);
  }

  return (
    <div className="space-y-5">
      {product.sizes && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">সাইজ</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => setSize(s)}
                className={`min-w-12 rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${size === s ? "border-brand bg-brand text-brand-fg" : "border-line hover:border-ink"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">পরিমাণ</span>
        <div className="flex items-center rounded-full border border-line">
          <button type="button" aria-label="কমান" onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-2"><Minus size={16} /></button>
          <span className="w-8 text-center text-sm" aria-live="polite">{qty}</span>
          <button type="button" aria-label="বাড়ান" onClick={() => setQty((q) => Math.min(99, q + 1))} className="p-2"><Plus size={16} /></button>
        </div>
      </div>

      <div className="flex gap-3">
        <Button className="flex-1 py-3" disabled={!canBuy} onClick={handleAdd}>{label}</Button>
        <button
          type="button"
          aria-pressed={wished}
          aria-label="উইশলিস্টে যোগ করুন"
          onClick={() => toggleWish(product.id)}
          className="rounded-full border border-line p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <Heart size={20} className={wished ? "fill-red-500 text-red-500" : ""} />
        </button>
      </div>

      {/* Sticky add-to-cart bar for mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-surface p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{product.name}</p>
          <p className="font-semibold">{formatBDT(product.price.amount)}</p>
        </div>
        <Button disabled={!canBuy} onClick={handleAdd}>কার্টে যোগ</Button>
      </div>
    </div>
  );
}
