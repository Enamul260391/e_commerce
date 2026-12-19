"use client";
import { T } from "@repo/ui";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { flipBannerAction, moveBannerAction, removeBannerAction, saveBannerAction } from "@/app/actions";
import type { Banner } from "@repo/types";
import { Badge, Button, ConfirmDialog, EmptyState, Input, Modal, Select, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

const schema = z.object({
  title: z.string().min(2, "শিরোনাম লিখুন"),
  subtitle: z.string().max(160),
  image: z.string().url("সঠিক ইমেজ URL দিন"),
  link: z.string().regex(/^\//, "লিংক / দিয়ে শুরু হতে হবে"),
  position: z.enum(["hero", "promo", "category"]),
  active: z.boolean(),
});
type Values = z.infer<typeof schema>;

const POSITION: Record<Banner["position"], string> = { hero: "হিরো", promo: "প্রোমো", category: "ক্যাটেগরি" };

export function BannersPanel({ banners }: { banners: Banner[] }) {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<Banner | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Banner | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", subtitle: "", image: "", link: "/", position: "hero", active: true },
  });

  const open = (b?: Banner) => {
    setEditing(b ?? "new");
    reset(b ? { title: b.title, subtitle: b.subtitle, image: b.image, link: b.link, position: b.position, active: b.active }
      : { title: "", subtitle: "", image: "", link: "/", position: "hero", active: true });
  };

  const run = (fn: () => Promise<void>, message: string) =>
    start(async () => {
      try { await fn(); toast(message); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });

  const onSubmit = handleSubmit((v) => {
    const id = editing && editing !== "new" ? editing.id : null;
    run(async () => { await saveBannerAction(id, v); setEditing(null); }, id ? "ব্যানার আপডেট হয়েছে" : "ব্যানার তৈরি হয়েছে");
  });

  const confirmDelete = () => {
    const id = toDelete?.id;
    if (!id) return;
    run(async () => { await removeBannerAction(id); setToDelete(null); }, "ব্যানার মুছে ফেলা হয়েছে");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => open()}><T k="নতুন ব্যানার" /></Button></div>
      {banners.length === 0 ? (
        <EmptyState title="কোনো ব্যানার নেই" description="হোম পেজে দেখাতে নতুন ব্যানার যোগ করুন।" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-line/30 text-xs text-muted">
              <tr>
                <th scope="col" className="p-3"><T k="ব্যানার" /></th><th scope="col" className="p-3"><T k="অবস্থান" /></th><th scope="col" className="p-3"><T k="অবস্থা" /></th>
                <th scope="col" className="p-3 text-right"><T k="ক্রম" /></th><th scope="col" className="p-3 text-right"><span className="sr-only"><T k="কাজ" /></span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {banners.map((b) => (
                <tr key={b.id}>
                  <td className="p-3"><span className="font-medium">{b.title}</span><span className="block text-xs text-muted">{b.subtitle || b.link}</span></td>
                  <td className="p-3">{POSITION[b.position]}</td>
                  <td className="p-3"><Badge tone={b.active ? "success" : "neutral"}>{b.active ? "প্রকাশিত" : "বন্ধ"}</Badge></td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button type="button" aria-label={`${b.title} উপরে সরান`} disabled={pending} onClick={() => run(() => moveBannerAction(b.id, -1), "ক্রম বদলেছে")} className="px-2 text-brand disabled:opacity-50">↑</button>
                    <button type="button" aria-label={`${b.title} নিচে সরান`} disabled={pending} onClick={() => run(() => moveBannerAction(b.id, 1), "ক্রম বদলেছে")} className="px-2 text-brand disabled:opacity-50">↓</button>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button type="button" disabled={pending} onClick={() => run(() => flipBannerAction(b.id), "অবস্থা বদলেছে")} className="text-brand hover:underline"><T k={b.active ? "বন্ধ করুন" : "চালু করুন"} /></button>
                    <span className="mx-2 text-line">|</span>
                    <button type="button" onClick={() => open(b)} className="text-brand hover:underline"><T k="সম্পাদনা" /></button>
                    <span className="mx-2 text-line">|</span>
                    <button type="button" onClick={() => setToDelete(b)} className="text-red-600 hover:underline"><T k="মুছুন" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing && editing !== "new" ? "ব্যানার সম্পাদনা" : "নতুন ব্যানার"}
        footer={<><Button variant="outline" onClick={() => setEditing(null)}><T k="বাতিল" /></Button><Button form="banner-form" type="submit" disabled={pending}><T k="সংরক্ষণ" /></Button></>}
      >
        <form id="banner-form" onSubmit={onSubmit} noValidate className="space-y-4">
          <Field label="শিরোনাম" error={errors.title?.message}><Input {...register("title")} /></Field>
          <Field label="সাব-শিরোনাম" error={errors.subtitle?.message}><Input {...register("subtitle")} /></Field>
          <Field label="ইমেজ URL" error={errors.image?.message}><Input {...register("image")} placeholder="https://..." /></Field>
          <Field label="লিংক" error={errors.link?.message}><Input {...register("link")} placeholder="/category/electronics" /></Field>
          <Field label="অবস্থান">
            <Select {...register("position")}><option value="hero"><T k="হিরো" /></option><option value="promo"><T k="প্রোমো" /></option><option value="category"><T k="ক্যাটেগরি" /></option></Select>
          </Field>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" {...register("active")} className="h-5 w-5 accent-brand" /><T k="সক্রিয়" /></label>
        </form>
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="ব্যানার মুছে ফেলবেন?"
        description={<>{toDelete?.title} <T k="ব্যানারটি মুছে ফেলা হবে।" /></>}
        confirmLabel="মুছে ফেলুন"
        pending={pending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
