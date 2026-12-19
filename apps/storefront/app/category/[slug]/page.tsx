import { T } from "@repo/ui";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrands, getCategoryBySlug, getProductsPage, type ProductFilters } from "@repo/api-client";
import type { SortKey } from "@repo/types";
import { ProductCard } from "@/components/product-card";
import { ProductListItem } from "@/components/product-list-item";
import { FilterForm } from "@/components/filter-form";
import { FilterDrawer } from "@/components/filter-drawer";
import { Pagination } from "@/components/pagination";
import { ViewToggle } from "@/components/view-toggle";
import { EmptyState } from "@repo/ui";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "popular", label: "জনপ্রিয়" },
  { key: "newest", label: "নতুন" },
  { key: "price-asc", label: "দাম: কম থেকে বেশি" },
  { key: "price-desc", label: "দাম: বেশি থেকে কম" },
];

type SP = { sort?: string; stock?: string; brand?: string; min?: string; max?: string; rating?: string; view?: string; page?: string };
const num = (v?: string) => (v && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : undefined);

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const sort = (SORTS.some((s) => s.key === sp.sort) ? sp.sort : "popular") as SortKey;
  const view = sp.view === "list" ? "list" : "grid";
  const inStock = sp.stock === "1";
  const brand = sp.brand || undefined;
  const min = num(sp.min);
  const max = num(sp.max);
  const rating = num(sp.rating);
  const page = num(sp.page) ?? 1;

  const filters: ProductFilters = { categorySlug: slug, sort, inStockOnly: inStock, brand, min, max, minRating: rating };
  const [result, brands] = await Promise.all([getProductsPage({ ...filters, page, pageSize: 6 }), getBrands(slug)]);

  // Keep all current filters and override only the given keys.
  const qs = (over: Record<string, string | undefined> = {}) => {
    const cur: Record<string, string | undefined> = {
      sort, brand, min: min?.toString(), max: max?.toString(), stock: inStock ? "1" : undefined,
      rating: rating?.toString(), view: view === "list" ? "list" : undefined, ...over,
    };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(cur)) if (v) p.set(k, v);
    const s = p.toString();
    return `/category/${slug}${s ? `?${s}` : ""}`;
  };

  const form = (
    <FilterForm brands={brands} brand={brand} min={min} max={max} inStock={inStock} sort={sort} rating={rating} resetHref={`/category/${slug}`} />
  );

  return (
    <div className="grid gap-8 md:grid-cols-[220px_1fr]">
      <aside className="hidden md:block">
        <h2 className="mb-4 text-sm font-semibold"><T k="ফিল্টার" /></h2>
        {form}
      </aside>

      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold"><T k={category.name} /></h1>
            <p className="mt-1 text-sm text-muted">{result.total} টি পণ্য</p>
          </div>
          <div className="flex items-center gap-2">
            <ViewToggle view={view} />
            <FilterDrawer>{form}</FilterDrawer>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          {SORTS.map((s) => (
            <Link
              key={s.key}
              href={qs({ sort: s.key, page: undefined })}
              aria-current={sort === s.key ? "page" : undefined}
              className={`rounded-full border px-3 py-1.5 ${sort === s.key ? "border-brand bg-brand text-brand-fg" : "border-line hover:border-ink"}`}
            >
              {s.label}
            </Link>
          ))}
        </div>

        {result.items.length === 0 ? (
          <EmptyState title="এই ফিল্টারে কোনো পণ্য নেই" description="ফিল্টার বদলে আবার দেখুন।" action={<Link href={`/category/${slug}`} className="font-semibold text-brand"><T k="সব পণ্য দেখুন" /></Link>} />
        ) : (
          <>
            {view === "grid" ? (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                {result.items.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            ) : (
              <div className="space-y-3">
                {result.items.map((p) => <ProductListItem key={p.id} product={p} />)}
              </div>
            )}
            <Pagination page={result.page} totalPages={result.totalPages} hrefFor={(n) => qs({ page: n === 1 ? undefined : String(n) })} />
          </>
        )}
      </div>
    </div>
  );
}
