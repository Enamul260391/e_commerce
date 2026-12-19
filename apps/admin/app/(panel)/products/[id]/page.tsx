import { T } from "@repo/ui";
import { notFound } from "next/navigation";
import { getAnyProduct, listCategories } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { ProductForm } from "@/components/product-form";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await assertAccess("/products");
  const { id } = await params;
  const [p, categories] = await Promise.all([getAnyProduct(id), listCategories()]);
  if (!p) notFound();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold"><T k="পণ্য সম্পাদনা" /></h1>
      <ProductForm
        id={p.id}
        categories={categories}
        defaults={{
          name: p.name, slug: p.slug, brand: p.brand, categoryId: p.categoryId,
          price: String(p.price.amount), compareAt: p.compareAtPrice ? String(p.compareAtPrice.amount) : "",
          stock: String(p.stock), sizes: p.sizes?.join(", ") ?? "", colors: p.colors?.join(", ") ?? "", description: p.description,
          published: p.published, seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "",
        }}
        images={p.images}
        variants={p.variants}
      />
    </div>
  );
}
