import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrands, getCategoryBySlug, getProducts, type ProductFilters } from "@repo/api-client";
import type { SortKey } from "@repo/types";
import { ProductCard } from "@/components/product-card";
import { FilterForm } from "@/components/filter-form";
import { FilterDrawer } from "@/components/filter-drawer";
import { EmptyState } from "@repo/ui";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "popular", label: "জনপ্রিয়" },
  { key: "newest", label: "নতুন" },
  { key: "price-asc", label: "দাম: কম থেকে বেশি" },
  { key: "price-desc", label: "দাম: বেশি থেকে কম" },
];

type SP = { sort?: string; stock?: string; brand?: string; min?: string; max?: string };
const num = (v?: string) => (v && !Number.isNaN(Number(v)) && v !== "" ? Number(v) : undefined);

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const sort = (SORTS.some((s) => s.key === sp.sort) ? sp.sort : "popular") as SortKey;
  const inStock = sp.stock === "1";
  const brand = sp.brand || undefined;
  const min = num(sp.min);
  const max = num(sp.max);

  const filters: ProductFilters = { categorySlug: slug, sort, inStockOnly: inStock, brand, min, max };
  const [products, brands] = await Promise.all([getProducts(filters), getBrands(slug)]);

  // Build a link that keeps every current filter and overrides the given ones.
  const qs = (over: Partial<Record<"sort" | "stock" | "brand" | "min" | "max", string | undefined>>) => {
    const cur: Record<string, string | undefined> = {
      sort, brand: brand ?? undefined, min: min?.toString(), max: max?.toString(), stock: inStock ? "1" : undefined, ...over,
    };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(cur)) if (v) p.set(k, v);
    const s = p.toString();
    return `/category/${slug}${s ? `?${s}` : ""}`;
  };

  const form = (
    <FilterForm brands={brands} brand={brand} min={min} max={max} inStock={inStock} sort={sort} resetHref={`/category/${slug}`} />
  );

  return (
    <div className="grid gap-8 md:grid-cols-[220px_1fr]">
      <aside className="hidden md:block">
        <h2 className="mb-4 text-sm font-semibold">ফিল্টার</h2>
        {form}
      </aside>

      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{category.name}</h1>
            <p className="mt-1 text-sm text-muted">{products.length} টি পণ্য</p>
          </div>
          <FilterDrawer>{form}</FilterDrawer>
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          {SORTS.map((s) => (
            <Link
              key={s.key}
              href={qs({ sort: s.key })}
              aria-current={sort === s.key ? "page" : undefined}
              className={`rounded-full border px-3 py-1.5 ${sort === s.key ? "border-brand bg-brand text-brand-fg" : "border-line hover:border-ink"}`}
            >
              {s.label}
            </Link>
          ))}
        </div>

        {products.length === 0 ? (
          <EmptyState title="এই ফিল্টারে কোনো পণ্য নেই" description="ফিল্টার বদলে আবার দেখুন।" action={<Link href={`/category/${slug}`} className="font-semibold text-brand">সব পণ্য দেখুন</Link>} />
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
