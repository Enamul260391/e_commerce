import { listAllProducts, listCategories } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { CategoryReorder } from "@/components/category-reorder";
import { PageHeader } from "@/components/page-header";

export default async function CategoriesPage() {
  await assertAccess("/categories");
  const [cats, products] = await Promise.all([listCategories(), listAllProducts()]);
  const rows = cats.map((c) => ({
    id: c.id, name: c.name, slug: c.slug, parentId: c.parentId,
    count: products.filter((p) => p.categoryId === c.id).length,
  }));
  return (
    <div className="space-y-6">
      <PageHeader title="ক্যাটেগরি" description="নেস্টেড ট্রিতে ড্র্যাগ করে ক্রম ও প্যারেন্ট বদলান। নতুন ক্যাটেগরি যোগ বা মুছে ফেলুন।" />
      <CategoryReorder rows={rows} />
    </div>
  );
}
