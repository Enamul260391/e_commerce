import { listAllProducts, listCategories } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { CategoryReorder } from "@/components/category-reorder";

export default async function CategoriesPage() {
  await assertAccess("/categories");
  const [cats, products] = await Promise.all([listCategories(), listAllProducts()]);
  const rows = cats.map((c) => ({
    id: c.id, name: c.name, slug: c.slug,
    count: products.filter((p) => p.categoryId === c.id).length,
  }));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ক্যাটেগরি</h1>
        <p className="mt-1 text-sm text-muted">স্টোরফ্রন্টে যে ক্রমে দেখাবে, সেই ক্রমে সাজান। ডেমো: এখন সমতল তালিকা, নেস্টেড ট্রি পরের ধাপে।</p>
      </div>
      <CategoryReorder rows={rows} />
    </div>
  );
}
