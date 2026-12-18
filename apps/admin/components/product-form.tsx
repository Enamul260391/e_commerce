"use client";
import { useEffect, useState, useTransition, type ChangeEvent, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { saveProduct } from "@/app/actions";
import type { ProductInput } from "@repo/api-client";
import { Button, Input, useToast } from "@repo/ui";
import { Field } from "@/components/field";

const schema = z.object({
  name: z.string().min(2, "নাম লিখুন"),
  slug: z.string().regex(/^[a-z0-9-]+$/, "শুধু ছোট হাতের ইংরেজি, সংখ্যা ও হাইফেন"),
  brand: z.string().min(1, "ব্র্যান্ড লিখুন"),
  categoryId: z.string().min(1, "ক্যাটেগরি বাছাই করুন"),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "সঠিক দাম দিন"),
  compareAt: z.string().regex(/^(\d+(\.\d{1,2})?)?$/, "সঠিক দাম দিন"),
  stock: z.string().regex(/^\d+$/, "স্টক ০ বা তার বেশি হতে হবে"),
  sizes: z.string(),
  description: z.string().min(10, "কমপক্ষে ১০ অক্ষরের বর্ণনা লিখুন"),
  published: z.boolean(),
  seoTitle: z.string().max(60, "৬০ অক্ষরের মধ্যে রাখুন"),
  seoDescription: z.string().max(160, "১৬০ অক্ষরের মধ্যে রাখুন"),
});
export type ProductFormValues = z.infer<typeof schema>;

export function ProductForm({
  id,
  categories,
  defaults,
}: {
  id?: string;
  categories: { id: string; name: string }[];
  defaults: ProductFormValues;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });
  const name = watch("name");

  // Revoke object URLs when the file list changes or the component unmounts.
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const images = [...list].filter((f) => f.type.startsWith("image/")).slice(0, 6);
    setFiles((prev) => [...prev, ...images].slice(0, 6));
  }

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      const payload: ProductInput = {
        name: v.name,
        slug: v.slug,
        brand: v.brand,
        categoryId: v.categoryId,
        price: Number(v.price),
        compareAt: v.compareAt ? Number(v.compareAt) : undefined,
        stock: Number(v.stock),
        sizes: v.sizes.split(",").map((s) => s.trim()).filter(Boolean),
        description: v.description,
        published: v.published,
        seoTitle: v.seoTitle || undefined,
        seoDescription: v.seoDescription || undefined,
      };
      try {
        await saveProduct(id ?? null, payload);
        toast(id ? "পণ্য আপডেট হয়েছে" : "নতুন পণ্য যোগ হয়েছে");
        router.push("/products");
      } catch (e) {
        toast(e instanceof Error ? e.message : "সংরক্ষণ করা যায়নি", "error");
      }
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <section className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><Field label="পণ্যের নাম" error={errors.name?.message}><Input {...register("name")} /></Field></div>
          <Field label="স্লাগ (URL)" error={errors.slug?.message} hint="ইংরেজি, হাইফেন দিয়ে"><Input {...register("slug")} /></Field>
          <Field label="ব্র্যান্ড" error={errors.brand?.message}><Input {...register("brand")} /></Field>
          <Field label="ক্যাটেগরি" error={errors.categoryId?.message}>
            <select className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm" {...register("categoryId")}>
              <option value="">বাছাই করুন</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="সাইজ (কমা দিয়ে)" hint="যেমন: S, M, L, XL। খালি রাখলে সাইজ লাগবে না" error={errors.sizes?.message}><Input {...register("sizes")} /></Field>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <Field label="দাম (৳)" error={errors.price?.message}><Input inputMode="decimal" {...register("price")} /></Field>
          <Field label="আগের দাম (৳)" hint="ছাড় দেখাতে" error={errors.compareAt?.message}><Input inputMode="decimal" {...register("compareAt")} /></Field>
          <Field label="স্টক" error={errors.stock?.message}><Input inputMode="numeric" {...register("stock")} /></Field>
        </section>

        <Field label="বর্ণনা" error={errors.description?.message}>
          <textarea rows={6} className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm" {...register("description")} />
        </Field>

        <section className="space-y-4 rounded-card border border-line p-5">
          <h2 className="font-semibold">SEO</h2>
          <Field label="শিরোনাম" hint="৬০ অক্ষরের মধ্যে" error={errors.seoTitle?.message}><Input {...register("seoTitle")} /></Field>
          <Field label="মেটা বর্ণনা" hint="১৬০ অক্ষরের মধ্যে" error={errors.seoDescription?.message}><Input {...register("seoDescription")} /></Field>
        </section>
      </div>

      <aside className="h-fit space-y-6">
        <section className="space-y-3 rounded-card border border-line p-5">
          <h2 className="font-semibold">ছবি</h2>
          <label
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`grid cursor-pointer place-items-center rounded-card border-2 border-dashed p-6 text-center text-sm ${dragging ? "border-brand bg-brand/5" : "border-line"}`}
          >
            <span>ছবি এখানে টেনে আনুন, অথবা ক্লিক করুন</span>
            <span className="text-xs text-muted">সর্বোচ্চ ৬টি, JPG/PNG/WebP</span>
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e: ChangeEvent<HTMLInputElement>) => addFiles(e.target.files)} />
          </label>
          {previews.length > 0 && (
            <ul className="grid grid-cols-3 gap-2">
              {previews.map((src, i) => (
                <li key={src} className="relative aspect-square overflow-hidden rounded-md bg-line/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`আপলোড ${i + 1}`} className="h-full w-full object-cover" />
                  <button type="button" aria-label="সরান" onClick={() => setFiles((f) => f.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-black/60 px-1.5 text-xs text-white">✕</button>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted">ডেমো: ছবি এখনো সার্ভারে যায় না। আপলোড S3/R2-তে যুক্ত হবে।</p>
        </section>

        <section className="space-y-4 rounded-card border border-line p-5">
          <label className="flex items-center justify-between gap-3">
            <span className="font-semibold">স্টোরে প্রকাশ করুন</span>
            <input type="checkbox" className="h-5 w-5 accent-brand" {...register("published")} />
          </label>
          <p className="text-xs text-muted">{name ? `"${name}" ` : ""}বন্ধ থাকলে গ্রাহকরা এটি দেখতে পাবেন না।</p>
          <Button type="submit" className="w-full" disabled={pending}>{pending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}</Button>
        </section>
      </aside>
    </form>
  );
}
