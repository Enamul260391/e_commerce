"use client";
import { T } from "@repo/ui";

import { useEffect, useState, useTransition, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { saveProduct, uploadProductImages } from "@/app/actions";
import { formatBDT, type ProductInput } from "@repo/api-client";
import type { Variant } from "@repo/types";
import { Button, Input, Select, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

const schema = z.object({
  name: z.string().min(2, "নাম লিখুন"),
  slug: z.string().regex(/^[a-z0-9-]+$/, "শুধু ছোট হাতের ইংরেজি, সংখ্যা ও হাইফেন"),
  brand: z.string().min(1, "ব্র্যান্ড লিখুন"),
  categoryId: z.string().min(1, "ক্যাটেগরি বাছাই করুন"),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "সঠিক দাম দিন"),
  compareAt: z.string().regex(/^(\d+(\.\d{1,2})?)?$/, "সঠিক দাম দিন"),
  stock: z.string().regex(/^\d+$/, "স্টক ০ বা তার বেশি হতে হবে"),
  sizes: z.string(),
  colors: z.string(),
  description: z.string().min(10, "কমপক্ষে ১০ অক্ষরের বর্ণনা লিখুন"),
  published: z.boolean(),
  seoTitle: z.string().max(60, "৬০ অক্ষরের মধ্যে রাখুন"),
  seoDescription: z.string().max(160, "১৬০ অক্ষরের মধ্যে রাখুন"),
});
export type ProductFormValues = z.infer<typeof schema>;

type VariantRow = { id?: string; label: string; sku: string; price: string; stock: string };

export function ProductForm({
  id,
  categories,
  defaults,
  images = [],
  variants = [],
}: {
  id?: string;
  categories: { id: string; name: string }[];
  defaults: ProductFormValues;
  images?: string[];
  variants?: Variant[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [existing, setExisting] = useState<string[]>(images);
  const [dragging, setDragging] = useState(false);
  const [rows, setRows] = useState<VariantRow[]>(
    variants.length ? variants.map((v) => ({ id: v.id, label: Object.values(v.options).join(" / "), sku: v.sku, price: String(v.price), stock: String(v.stock) })) : [],
  );

  const { register, handleSubmit, watch, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(schema), defaultValues: defaults,
  });
  const name = watch("name");

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const picked = [...list].filter((f) => f.type.startsWith("image/")).slice(0, 6);
    setFiles((prev) => [...prev, ...picked].slice(0, 6));
  }

  const onDrop = (e: DragEvent<HTMLLabelElement>) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); };

  const addVariant = () => setRows((r) => [...r, { label: "", sku: "", price: String(Number(watch("price")) || 0), stock: "0" }]);
  const updateVariant = (i: number, key: keyof VariantRow, value: string) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value } : row)));

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      try {
        const uploaded = files.length ? await uploadProductImages(files) : [];
        const payload: ProductInput = {
          name: v.name, slug: v.slug, brand: v.brand, categoryId: v.categoryId,
          price: Number(v.price), compareAt: v.compareAt ? Number(v.compareAt) : undefined,
          stock: Number(v.stock),
          sizes: v.sizes.split(",").map((s) => s.trim()).filter(Boolean),
          colors: v.colors.split(",").map((c) => c.trim()).filter(Boolean),
          variants: rows.filter((r) => r.label && r.sku).map((r) => ({
            id: r.id ?? `v_${Date.now()}_${r.sku}`,
            productId: id ?? "",
            sku: r.sku,
            options: { label: r.label },
            price: Number(r.price) || Number(v.price),
            stock: Number(r.stock) || 0,
          })),
          images: [...existing, ...uploaded],
          description: v.description, published: v.published,
          seoTitle: v.seoTitle || undefined, seoDescription: v.seoDescription || undefined,
        };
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
            <Select {...register("categoryId")}>
              <option value=""><T k="বাছাই করুন" /></option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="সাইজ (কমা দিয়ে)" hint="যেমন: S, M, L, XL" error={errors.sizes?.message}><Input {...register("sizes")} /></Field>
          <Field label="রং (কমা দিয়ে)" hint="যেমন: কালো, সাদা" error={errors.colors?.message}><Input {...register("colors")} /></Field>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <Field label="দাম (৳)" error={errors.price?.message}><Input inputMode="decimal" {...register("price")} /></Field>
          <Field label="আগের দাম (৳)" hint="ছাড় দেখাতে" error={errors.compareAt?.message}><Input inputMode="decimal" {...register("compareAt")} /></Field>
          <Field label="স্টক" error={errors.stock?.message}><Input inputMode="numeric" {...register("stock")} /></Field>
        </section>

        <section className="space-y-3 rounded-card border border-line p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold"><T k="ভেরিয়েন্ট" /></h2>
            <Button type="button" variant="outline" onClick={addVariant}><Plus size={16} /><T k="যোগ করুন" /></Button>
          </div>
          {rows.length === 0 ? (
            <p className="text-sm text-muted"><T k="কোনো ভেরিয়েন্ট নেই। সাধারণ পণ্য হলে খালি রাখুন।" /></p>
          ) : (
            <ul className="space-y-3">
              {rows.map((row, i) => (
                <li key={i} className="grid grid-cols-2 gap-3 rounded-lg bg-line/20 p-3 md:grid-cols-5">
                  <Input value={row.label} onChange={(e) => updateVariant(i, "label", e.target.value)} placeholder="M / কালো" aria-label="ভেরিয়েন্টের নাম" />
                  <Input value={row.sku} onChange={(e) => updateVariant(i, "sku", e.target.value)} placeholder="SKU" aria-label="SKU" />
                  <Input value={row.price} onChange={(e) => updateVariant(i, "price", e.target.value)} inputMode="decimal" placeholder={`দাম ${formatBDT(Number(watch("price")) || 0)}`} aria-label="ভেরিয়েন্ট দাম" />
                  <Input value={row.stock} onChange={(e) => updateVariant(i, "stock", e.target.value)} inputMode="numeric" placeholder="স্টক" aria-label="ভেরিয়েন্ট স্টক" />
                  <Button type="button" variant="ghost" aria-label="ভেরিয়েন্ট মুছুন" onClick={() => setRows((r) => r.filter((_, j) => j !== i))}><Trash2 size={16} /></Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Field label="বর্ণনা" error={errors.description?.message}>
          <textarea rows={6} className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand" {...register("description")} />
        </Field>

        <section className="space-y-4 rounded-card border border-line p-5">
          <h2 className="font-semibold">SEO</h2>
          <Field label="শিরোনাম" hint="৬০ অক্ষরের মধ্যে" error={errors.seoTitle?.message}><Input {...register("seoTitle")} /></Field>
          <Field label="মেটা বর্ণনা" hint="১৬০ অক্ষরের মধ্যে" error={errors.seoDescription?.message}><Input {...register("seoDescription")} /></Field>
        </section>
      </div>

      <aside className="h-fit space-y-6">
        <section className="space-y-3 rounded-card border border-line p-5">
          <h2 className="font-semibold"><T k="ছবি আপলোড" /></h2>
          <label
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`grid cursor-pointer place-items-center rounded-card border-2 border-dashed p-6 text-center text-sm ${dragging ? "border-brand bg-brand/5" : "border-line"}`}
          >
            <span><T k="ছবি এখানে টেনে আনুন, অথবা ক্লিক করুন" /></span>
            <span className="text-xs text-muted"><T k="সর্বোচ্চ ৬টি, JPG/PNG/WebP, প্রতিটি ৫ MB" /></span>
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e: ChangeEvent<HTMLInputElement>) => addFiles(e.target.files)} />
          </label>
          {(existing.length > 0 || previews.length > 0) && (
            <ul className="grid grid-cols-3 gap-2">
              {[...existing.map((src) => ({ src, key: src, isNew: false })), ...previews.map((src, i) => ({ src, key: `new-${i}`, isNew: true }))].map((item) => (
                <li key={item.key} className="relative aspect-square overflow-hidden rounded-md bg-line/40">
                  <Image src={item.src} alt="পণ্যের ছবি" fill sizes="100px" className="object-cover" unoptimized={item.isNew} />
                  <button type="button" aria-label="ছবি সরান" onClick={() => item.isNew ? setFiles((f) => f.filter((_, j) => previews[j] !== item.src)) : setExisting((e) => e.filter((s) => s !== item.src))}
                    className="absolute right-1 top-1 rounded-full bg-black/60 px-1.5 text-xs text-white">✕</button>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted"><T k="ডেমো আপলোড সার্ভারের /public/uploads-এ সংরক্ষিত হয়; প্রোডাকশনে S3/R2 ব্যবহার করুন।" /></p>
        </section>

        <section className="space-y-4 rounded-card border border-line p-5">
          <label className="flex items-center justify-between gap-3">
            <span className="font-semibold"><T k="স্টোরে প্রকাশ করুন" /></span>
            <input type="checkbox" className="h-5 w-5 accent-brand" {...register("published")} />
          </label>
          <p className="text-xs text-muted">{name ? `"${name}" ` : ""}বন্ধ থাকলে গ্রাহকরা এটি দেখতে পাবেন না।</p>
          <Button type="submit" className="w-full" disabled={pending}>{pending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}</Button>
        </section>
      </aside>
    </form>
  );
}
