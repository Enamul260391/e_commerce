"use client";
import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Sheet } from "@repo/ui";
import { useCart, cartCount } from "@/lib/cart-store";
import { CartView } from "./cart-view";

export function CartBadge() {
  const lines = useCart((s) => s.lines);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => setMounted(true), []);
  const count = mounted ? cartCount(lines) : 0;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`কার্ট, ${count} টি পণ্য`} aria-haspopup="dialog"
        className="relative rounded-full p-2 hover:bg-line/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
        <ShoppingBag size={20} />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-semibold text-brand-fg">
            {count}
          </span>
        )}
      </button>
      <Sheet open={open} onOpenChange={setOpen} title="আপনার কার্ট">
        <CartView />
      </Sheet>
    </>
  );
}
