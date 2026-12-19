"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useCart, cartCount } from "@/lib/cart-store";

// The cart lives on its own page (/cart); this is just the header shortcut.
export function CartBadge() {
  const t = useTranslations();
  const path = usePathname();
  const lines = useCart((s) => s.lines);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Keep tabs in sync when another tab changes the persisted cart.
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === "cart-v2") void useCart.persist.rehydrate();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const count = mounted ? cartCount(lines) : 0;
  return (
    <Link
      href="/cart"
      aria-label={`${t("আপনার কার্ট")} (${count})`}
      aria-current={path === "/cart" ? "page" : undefined}
      className="relative rounded-full p-2 hover:bg-line/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <ShoppingBag size={20} />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-semibold text-brand-fg">
          {count}
        </span>
      )}
    </Link>
  );
}
