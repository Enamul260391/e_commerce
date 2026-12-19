"use client";
import { T } from "@repo/ui";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { flipPageAction, removePageAction, savePageAction } from "@/app/actions";
import { formatDate } from "@repo/api-client";
import type { CmsPage } from "@repo/types";
import { Badge, Button, ConfirmDialog, EmptyState, Input, Modal, Textarea, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

const schema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{2,40}$/, "ছোট ইংরেজি ও সংখ্যা, ২–৪০ অক্ষর"),
  title: z.string().min(2, "শিরোনাম লিখুন"),
  body: z.string().min(10, "কমপক্ষে ১০ অক্ষর লিখুন"),
  published: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function CmsPanel({ pages }: { pages: CmsPage[] }) {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<CmsPage | "new" | null>(null);
  const [toDelete, setToDelete] = useState<CmsPage | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { slug: "", title: "", body: "", published: true },
  });

  const open = (p?: CmsPage) => {
    setEditing(p ?? "new");
    reset(p ? { slug: p.slug, title: p.title, body: p.body, published: p.published } : { slug: "", title: "", body: "", published: true });
  };

  const run = (fn: () => Promise<void>, message: string) =>
    start(async () => {
      try { await fn(); toast(message); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });

  const onSubmit = handleSubmit((v) => {
    const id = editing && editing !== "new" ? editing.id : null;
    run(async () => { await savePageAction(id, v); setEditing(null); }, id ? "পেজ আপডেট হয়েছে" : "পেজ তৈরি হয়েছে");
  });

  const confirmDelete = () => {
    const id = toDelete?.id;
    if (!id) return;
    run(async () => { await removePageAction(id); setToDelete(null); }, "পেজ মুছে ফেলা হয়েছে");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => open()}><T k="নতুন পেজ" /></Button></div>
      {pages.length === 0 ? (
        <EmptyState title="কোনো CMS পেজ নেই" description="about, contact, FAQ ইত্যাদি পেজ এখান থেকে যোগ করুন।" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-line/30 text-xs text-muted">
              <tr><th scope="col" className="p-3"><T k="পেজ" /></th><th scope="col" className="p-3"><T k="স্লাগ" /></th><th scope="col" className="p-3"><T k="অবস্থা" /></th><th scope="col" className="p-3"><T k="আপডেট" /></th><th scope="col" className="p-3 text-right"><span className="sr-only"><T k="কাজ" /></span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pages.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-medium">{p.title}</td>
                  <td className="p-3 font-mono text-xs">/pages/{p.slug}</td>
                  <td className="p-3"><Badge tone={p.published ? "success" : "neutral"}>{p.published ? "প্রকাশিত" : "খসড়া"}</Badge></td>
                  <td className="p-3 text-muted">{formatDate(p.updatedAt)}</td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button type="button" disabled={pending} onClick={() => run(() => flipPageAction(p.id), "অবস্থা বদলেছে")} className="text-brand hover:underline"><T k={p.published ? "খসড়া করুন" : "প্রকাশ করুন"} /></button>
                    <span className="mx-2 text-line">|</span>
                    <button type="button" onClick={() => open(p)} className="text-brand hover:underline"><T k="সম্পাদনা" /></button>
                    <span className="mx-2 text-line">|</span>
                    <button type="button" onClick={() => setToDelete(p)} className="text-red-600 hover:underline"><T k="মুছুন" /></button>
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
        title={editing && editing !== "new" ? "পেজ সম্পাদনা" : "নতুন CMS পেজ"}
        footer={<><Button variant="outline" onClick={() => setEditing(null)}><T k="বাতিল" /></Button><Button form="cms-form" type="submit" disabled={pending}><T k="সংরক্ষণ" /></Button></>}
      >
        <form id="cms-form" onSubmit={onSubmit} noValidate className="space-y-4">
          <Field label="শিরোনাম" error={errors.title?.message}><Input {...register("title")} /></Field>
          <Field label="স্লাগ" error={errors.slug?.message}><Input {...register("slug")} placeholder="return-policy" /></Field>
          <Field label="বিষয়বস্তু" error={errors.body?.message}><Textarea rows={8} {...register("body")} /></Field>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" {...register("published")} className="h-5 w-5 accent-brand" /><T k="প্রকাশিত" /></label>
        </form>
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="পেজ মুছে ফেলবেন?"
        description={<>{toDelete?.title} <T k="পেজটি মুছে ফেলা হবে।" /></>}
        confirmLabel="মুছে ফেলুন"
        pending={pending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
