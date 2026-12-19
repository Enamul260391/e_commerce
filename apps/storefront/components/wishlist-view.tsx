"use client";
import { T } from "@repo/ui";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProductById } from "@repo/api-client";
import { useWishlist } from "@/lib/wishlist-store";
import { ProductCard } from "@/components/product-card";
import { EmptyState, Skeleton } from "@repo/ui";

export function WishlistView() {
  const ids = useWishlist((s) => s.ids);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <Skeleton className="h-48 w-full" />;

  const items = ids.map((id) => getProductById(id)).filter((p): p is NonNullable<typeof p> => !!p);
  if (items.length === 0) {
    return (
      <EmptyState title="উইশলিস্ট খালি" description="পছন্দের পণ্যে হার্ট চাপলে এখানে জমা থাকবে।" action={<Link href="/" className="font-semibold text-brand"><T k="কেনাকাটা শুরু করুন" /></Link>} />
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {items.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
