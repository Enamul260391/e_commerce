import { T } from "@repo/ui";
import Link from "next/link";
import { listAllProducts, listCategories } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { ProductsTable } from "@/components/products-table";
import { Input, Button } from "@repo/ui";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await assertAccess("/products");
  const sp = await searchParams;
  const [all, cats] = await Promise.all([listAllProducts(), listCategories()]);
  const q = (sp.q ?? "").trim().toLowerCase();
  const status = sp.status ?? "all";

  const filtered = all.filter(
    (p) =>
      (!q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)) &&
      (status === "all" ||
        (status === "published" && p.published) ||
        (status === "draft" && !p.published) ||
        (status === "out" && p.stock === 0)),
  );

  const rows = filtered.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    image: p.images[0],
    category: cats.find((c) => c.id === p.categoryId)?.name ?? "",
    price: p.price.amount,
    stock: p.stock,
    published: p.published,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold"><T k="পণ্য" /></h1>
        <Link href="/products/new" className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg"><T k="নতুন পণ্য" /></Link>
      </div>

      <form className="flex flex-wrap items-center gap-2">
        <Input name="q" defaultValue={sp.q} placeholder="নাম বা ব্র্যান্ড খুঁজুন" className="max-w-xs" aria-label="পণ্য খুঁজুন" />
        <select name="status" defaultValue={status} aria-label="অবস্থা" className="rounded-lg border border-line bg-surface px-3 py-2.5 text-sm">
          <option value="all"><T k="সব" /></option>
          <option value="published"><T k="প্রকাশিত" /></option>
          <option value="draft"><T k="ড্রাফট" /></option>
          <option value="out"><T k="স্টক শেষ" /></option>
        </select>
        <Button type="submit" variant="outline"><T k="ফিল্টার" /></Button>
      </form>

      <p className="text-sm text-muted">{rows.length} টি পণ্য</p>
      <ProductsTable rows={rows} />
    </div>
  );
}
