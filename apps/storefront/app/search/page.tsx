import { T } from "@repo/ui";
import { searchProducts } from "@repo/api-client";
import { ProductCard } from "@/components/product-card";
import { SearchBox } from "@/components/search-box";
import { EmptyState } from "@repo/ui";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = q ? await searchProducts(q) : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold"><T k="সার্চ" /></h1>
      <SearchBox initialQuery={q} />
      {!q && <p className="text-sm text-muted"><T k="পণ্যের নাম, ব্র্যান্ড বা ধরন লিখে খুঁজুন।" /></p>}
      {q && results.length === 0 && (
        <EmptyState title={<><T k="এর জন্য কিছু পাওয়া যায়নি" /> &quot;{q}&quot;</>} description="অন্য শব্দ দিয়ে চেষ্টা করুন।" />
      )}
      {results.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
