import { T } from "@repo/ui";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { formatBDT } from "@repo/api-client";
import type { Product } from "@repo/types";

export function ProductListItem({ product }: { product: Product }) {
  return (
    <article className="flex gap-4 rounded-card border border-line p-3 sm:p-4">
      <Link href={`/products/${product.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-line/30 sm:h-32 sm:w-32">
        <Image src={product.images[0]} alt={product.name} fill sizes="128px" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div>
          <p className="text-xs text-muted">{product.brand}</p>
          <h3 className="truncate font-semibold"><Link href={`/products/${product.slug}`} className="hover:underline">{product.name}</Link></h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted"><Star size={13} className="fill-warning text-warning" /> {product.rating} ({product.reviewCount})</p>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <p className="font-bold text-brand">{formatBDT(product.price.amount)}</p>
          <Link href={`/products/${product.slug}`} className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:border-brand"><T k="বিবরণ" /></Link>
        </div>
      </div>
    </article>
  );
}
