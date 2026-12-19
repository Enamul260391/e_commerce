import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Star } from "lucide-react";
import { getCategories, getProductBySlug, getRelatedProducts, formatBDT } from "@repo/api-client";
import { TabsRoot, TabsList, TabsTrigger, TabsContent } from "@repo/ui";
import { ProductActions } from "@/components/product-actions";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCard } from "@/components/product-card";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, t] = await Promise.all([getProductBySlug(slug), getTranslations()]);
  if (!product) notFound();
  const [related, categories] = await Promise.all([getRelatedProducts(product), getCategories()]);
  const category = categories.find((c) => c.id === product.categoryId);
  const discount = product.compareAtPrice ? Math.round((1 - product.price.amount / product.compareAtPrice.amount) * 100) : 0;

  return (
    <div className="space-y-16">
      <nav aria-label="ব্রেডক্রাম্ব" className="text-sm text-muted">
        <Link href="/" className="hover:text-ink">{t("হোম")}</Link> / <Link href={`/category/${category?.slug ?? ""}`} className="hover:text-ink">{category?.name}</Link>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <ProductGallery product={product} />

        <div className="space-y-5">
          <div>
            <p className="text-sm text-muted">{product.brand}</p>
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted"><Star size={14} className="fill-warning text-warning" /> {product.rating} · {product.reviewCount} {t("রিভিউ")}</p>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-bold">{formatBDT(product.price.amount)}</span>
            {product.compareAtPrice && (
              <>
                <span className="text-muted line-through">{formatBDT(product.compareAtPrice.amount)}</span>
                <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-semibold text-brand-fg">-{discount}%</span>
              </>
            )}
          </div>
          <p className={`text-sm font-medium ${product.inStock ? "text-success" : "text-danger"}`}>{product.inStock ? t("স্টক আছে") : t("স্টক শেষ")}</p>
          <ProductActions product={product} />
        </div>
      </div>

      <TabsRoot defaultValue="description">
        <TabsList>
          <TabsTrigger value="description">{t("বর্ণনা")}</TabsTrigger>
          <TabsTrigger value="specs">{t("স্পেসিফিকেশন")}</TabsTrigger>
          <TabsTrigger value="reviews">{t("রিভিউ")}</TabsTrigger>
        </TabsList>
        <TabsContent value="description"><p className="max-w-3xl text-sm leading-relaxed text-muted">{product.description}</p></TabsContent>
        <TabsContent value="specs">
          <dl className="max-w-2xl divide-y divide-line rounded-card border border-line text-sm">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-right">{v}</dd></div>
            ))}
          </dl>
        </TabsContent>
        <TabsContent value="reviews">
          <div className="grid max-w-3xl gap-3 sm:grid-cols-2">
            {[{ n: "সাদিয়া", t: "মান ও ফিটিং দুটোই ভালো লেগেছে।" }, { n: "হাসান", t: "দাম অনুযায়ী ভালো পণ্য।" }].map((r) => (
              <div key={r.n} className="rounded-card border border-line p-4 text-sm"><p className="font-medium">{r.n}</p><p className="mt-1 text-muted">{r.t}</p></div>
            ))}
          </div>
        </TabsContent>
      </TabsRoot>

      {related.length > 0 && (
        <section aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-4 text-lg font-semibold">{t("সম্পর্কিত পণ্য")}</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
