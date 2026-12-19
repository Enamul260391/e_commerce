import { T } from "@repo/ui";
import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import type { Product } from "@repo/types";
import { formatBDT } from "@repo/api-client";

export function ProductCard({ product }: { product: Product }) {
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price.amount / product.compareAtPrice.amount) * 100)
    : 0;
  return (
    <Link href={`/products/${product.slug}`} className="group overflow-hidden rounded-card border border-line bg-surface transition hover:shadow-md">
      <div className="relative aspect-square bg-line/40">
        <Image src={product.images[0]} alt={product.name} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition group-hover:scale-105 motion-reduce:transform-none" />
        {discount > 0 && <span className="absolute left-2 top-2 rounded-md bg-brand px-2 py-0.5 text-xs font-semibold text-brand-fg">-{discount}%</span>}
        {!product.inStock && <span className="absolute inset-0 grid place-items-center bg-surface/70 text-sm font-medium"><T k="স্টক শেষ" /></span>}
      </div>
      <div className="space-y-1 p-3">
        <p className="text-xs text-muted">{product.brand}</p>
        <h3 className="line-clamp-2 text-sm font-medium">{product.name}</h3>
        <div className="flex items-center gap-1 text-xs text-muted">
          <Star size={12} className="fill-amber-400 text-amber-400" aria-hidden />
          {product.rating} ({product.reviewCount})
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-semibold">{formatBDT(product.price.amount)}</span>
          {product.compareAtPrice && <span className="text-xs text-muted line-through">{formatBDT(product.compareAtPrice.amount)}</span>}
        </div>
      </div>
    </Link>
  );
}
