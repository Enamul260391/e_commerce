import { listCategories } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { ProductForm } from "@/components/product-form";

export default async function NewProductPage() {
  await assertAccess("/products");
  const categories = await listCategories();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">নতুন পণ্য</h1>
      <ProductForm
        categories={categories}
        defaults={{ name: "", slug: "", brand: "", categoryId: "", price: "", compareAt: "", stock: "0", sizes: "", colors: "", description: "", published: false, seoTitle: "", seoDescription: "" }}
      />
    </div>
  );
}
