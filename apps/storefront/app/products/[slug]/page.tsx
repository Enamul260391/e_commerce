import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getProductBySlug, getRelatedProducts } from "@repo/api-client";
import { formatBDT } from "@repo/api-client";
import { ProductActions } from "@/components/product-actions";
import { ProductCard } from "@/components/product-card";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product);
  const category = (await getCategories()).find((c) => c.id === product.categoryId);
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price.amount / product.compareAtPrice.amount) * 100)
    : 0;

  return (
    <div className="space-y-16">
      <nav aria-label="ব্রেডক্রাম্ব" className="text-sm text-muted">
        <Link href="/" className="hover:text-ink">হোম</Link> / <Link href={`/category/${category?.slug ?? ""}`} className="hover:text-ink">{category?.name}</Link>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-3">
          {product.images.map((src, i) => (
            <div key={src} className="relative aspect-square overflow-hidden rounded-card bg-line/40">
              <Image src={src} alt={`${product.name} — ছবি ${i + 1}`} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover" priority={i === 0} />
            </div>
          ))}
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-sm text-muted">{product.brand}</p>
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <p className="mt-1 text-sm text-muted">★ {product.rating} · {product.reviewCount} টি রিভিউ</p>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold">{formatBDT(product.price.amount)}</span>
            {product.compareAtPrice && (
              <>
                <span className="text-muted line-through">{formatBDT(product.compareAtPrice.amount)}</span>
                <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-semibold text-brand-fg">-{discount}%</span>
              </>
            )}
          </div>
          <p className={`text-sm ${product.inStock ? "text-emerald-600" : "text-red-600"}`}>
            {product.inStock ? "স্টকে আছে" : "স্টক শেষ"}
          </p>
          <p className="text-sm leading-relaxed">{product.description}</p>
          <ProductActions product={product} />
        </div>
      </div>

      <section aria-labelledby="specs-heading" className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 id="specs-heading" className="mb-3 text-lg font-semibold">স্পেসিফিকেশন</h2>
          <dl className="divide-y divide-line rounded-card border border-line text-sm">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="mb-3 text-lg font-semibold">রিভিউ</h2>
          <div className="space-y-3">
            {[
              { n: "সাদিয়া", t: "মান ও ফিটিং দুটোই ভালো লেগেছে।" },
              { n: "হাসান", t: "দাম অনুযায়ী ভালো পণ্য।" },
            ].map((r) => (
              <div key={r.n} className="rounded-card border border-line p-4 text-sm">
                <p className="font-medium">{r.n}</p>
                <p className="mt-1 text-muted">{r.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-4 text-lg font-semibold">একই ধরনের পণ্য</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
