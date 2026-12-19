"use client";
import { useTranslations } from "next-intl";
import { T } from "@repo/ui";

import { useEffect, useState } from "react";
import { Heart, Minus, Plus } from "lucide-react";
import type { Product } from "@repo/types";
import { useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";
import { formatBDT } from "@repo/api-client";
import { Button, useToast } from "@repo/ui";

export function ProductActions({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const { toast } = useToast();
  const t = useTranslations();
  const [size, setSize] = useState<string | undefined>(product.sizes?.[0]);
  const [color, setColor] = useState<string | undefined>(product.colors?.[0]);
  const [qty, setQty] = useState(1);
  const [mounted, setMounted] = useState(false);
  const wishIds = useWishlist((s) => s.ids);
  const toggleWish = useWishlist((s) => s.toggle);
  useEffect(() => setMounted(true), []);
  const wished = mounted && wishIds.includes(product.id);
  const canBuy = product.inStock && (!product.sizes || Boolean(size));

  function handleAdd() {
    add(product, qty, size, color);
    toast(t("কার্টে যোগ হয়েছে"));
  }

  function handleWish() {
    toggleWish(product.id);
    toast(wished ? t("উইশলিস্ট থেকে বাদ দেওয়া হয়েছে") : t("উইশলিস্টে যোগ করা হয়েছে"));
  }

  const selector = (
    <>
      {product.sizes && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium"><T k="সাইজ" /></legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)}
                className={`min-w-12 rounded-lg border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${size === s ? "border-brand bg-brand text-brand-fg" : "border-line hover:border-ink"}`}>
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {product.colors && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium"><T k="রং" /></legend>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)}
                className={`rounded-full border px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${color === c ? "border-brand bg-brand text-brand-fg" : "border-line hover:border-ink"}`}>
                {c}
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );

  return (
    <div className="space-y-5">
      {selector}

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium"><T k="পরিমাণ" /></span>
        <div className="flex items-center rounded-full border border-line">
          <button type="button" aria-label={t("কমান")} onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"><Minus size={16} /></button>
          <span className="w-8 text-center text-sm" aria-live="polite">{qty}</span>
          <button type="button" aria-label={t("বাড়ান")} onClick={() => setQty((q) => Math.min(99, q + 1))} className="p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"><Plus size={16} /></button>
        </div>
      </div>

      <div className="flex gap-3">
        <Button className="flex-1 py-3" disabled={!canBuy} onClick={handleAdd}><T k={product.inStock ? "কার্টে যোগ করুন" : "স্টক শেষ"} /></Button>
        <button type="button" aria-pressed={wished} aria-label={t("উইশলিস্টে যোগ করুন")} onClick={handleWish}
          className="rounded-full border border-line p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          <Heart size={20} className={wished ? "fill-red-500 text-red-500" : ""} />
        </button>
      </div>

      {/* Sticky add-to-cart bar for mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-surface p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{product.name}</p>
          <p className="font-semibold">{formatBDT(product.price.amount)}</p>
        </div>
        <Button disabled={!canBuy} onClick={handleAdd}><T k="কার্টে যোগ" /></Button>
      </div>
    </div>
  );
}
