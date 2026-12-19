"use client";
import { T } from "@repo/ui";

import { useState, useTransition, type DragEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createCategoryAction, deleteCategoryAction, moveCategoryToAction, reorderCategory } from "@/app/actions";
import { Button, ConfirmDialog, EmptyState, Input, Modal, Select, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

type Row = { id: string; name: string; slug: string; count: number; parentId?: string };
const schema = z.object({
  name: z.string().min(2, "নাম লিখুন"),
  slug: z.string().regex(/^[a-z0-9-]{2,40}$/, "ছোট ইংরেজি, সংখ্যা ও হাইফেন"),
  parentId: z.string(),
});
type Values = z.infer<typeof schema>;

export function CategoryReorder({ rows }: { rows: Row[] }) {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [createOpen, setCreateOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Row | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema), defaultValues: { name: "", slug: "", parentId: "" },
  });

  const run = (fn: () => Promise<void>, message: string) =>
    start(async () => {
      try { await fn(); toast(message); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });

  const onCreate = handleSubmit((v) => run(async () => {
    await createCategoryAction({ name: v.name, slug: v.slug, parentId: v.parentId || undefined });
    reset(); setCreateOpen(false);
  }, "ক্যাটেগরি তৈরি হয়েছে"));

  const onDrop = (e: DragEvent, targetId?: string) => {
    e.preventDefault();
    e.stopPropagation();
    const id = dragging ?? e.dataTransfer.getData("text/plain");
    setDragging(null);
    if (!id || id === targetId) return;
    run(() => moveCategoryToAction(id, targetId), targetId ? "ক্যাটেগরি সরানো হয়েছে" : "শীর্ষ স্তরে সরানো হয়েছে");
  };

  const renderNode = (row: Row, depth: number): ReactNode => (
    <li key={row.id}>
      <div
        draggable
        onDragStart={(e) => { setDragging(row.id); e.dataTransfer.setData("text/plain", row.id); e.dataTransfer.effectAllowed = "move"; }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => onDrop(e, row.id)}
        className="flex cursor-grab items-center justify-between gap-3 border-b border-line p-3 last:border-0 hover:bg-line/20"
        style={{ paddingLeft: `${12 + depth * 24}px` }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <GripVertical size={16} className="shrink-0 text-muted" aria-hidden />
          <div className="min-w-0">
            <p className="truncate font-medium">{row.name}</p>
            <p className="text-xs text-muted">/category/{row.slug} · {row.count} টি পণ্য{depth > 0 ? " · সাব-ক্যাটেগরি" : ""}</p>
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="outline" className="!px-2 !py-1" aria-label={`${row.name} উপরে`} disabled={pending} onClick={() => run(() => reorderCategory(row.id, -1), "ক্রম বদলেছে")}><ArrowUp size={14} /></Button>
          <Button variant="outline" className="!px-2 !py-1" aria-label={`${row.name} নিচে`} disabled={pending} onClick={() => run(() => reorderCategory(row.id, 1), "ক্রম বদলেছে")}><ArrowDown size={14} /></Button>
          <Button variant="ghost" className="!px-2 !py-1" aria-label={`${row.name} মুছুন`} onClick={() => setToDelete(row)}><Trash2 size={14} /></Button>
        </div>
      </div>
      {childrenOf(row.id).length > 0 && <ul>{childrenOf(row.id).map((c) => renderNode(c, depth + 1))}</ul>}
    </li>
  );

  const childrenOf = (parentId?: string) => rows.filter((r) => r.parentId === parentId);

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => setCreateOpen(true)}><Plus size={16} /><T k="নতুন ক্যাটেগরি" /></Button></div>
      {rows.length === 0 ? (
        <EmptyState title="কোনো ক্যাটেগরি নেই" description="নতুন ক্যাটেগরি যোগ করুন।" />
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => onDrop(e)}
          className="rounded-card border border-line p-2"
        >
          <ul>{childrenOf().map((r) => renderNode(r, 0))}</ul>
          <p className="p-3 text-xs text-muted"><T k="টানা করে অন্য ক্যাটেগরির ওপর ছেড়ে দিলে সেটি তার শিশু হবে। খালি জায়গায় ছেড়ে দিলে শীর্ষ স্তরে ফিরবে।" /></p>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="নতুন ক্যাটেগরি"
        footer={<><Button variant="outline" onClick={() => setCreateOpen(false)}><T k="বাতিল" /></Button><Button form="category-form" type="submit" disabled={pending}><T k="তৈরি করুন" /></Button></>}>
        <form id="category-form" onSubmit={onCreate} noValidate className="space-y-4">
          <Field label="নাম" error={errors.name?.message}><Input {...register("name")} /></Field>
          <Field label="স্লাগ" error={errors.slug?.message}><Input {...register("slug")} placeholder="new-arrivals" /></Field>
          <Field label="প্যারেন্ট" hint="খালি রাখলে শীর্ষ স্তরে যাবে">
            <Select {...register("parentId")}><option value=""><T k="শীর্ষ স্তর" /></option>{rows.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog open={toDelete !== null} title="ক্যাটেগরি মুছে ফেলবেন?" description={<>{toDelete?.name} <T k="মুছে ফেলা হবে।" /></>}
        confirmLabel="মুছে ফেলুন" pending={pending} onConfirm={() => { if (toDelete) run(async () => { await deleteCategoryAction(toDelete.id); setToDelete(null); }, "ক্যাটেগরি মুছে ফেলা হয়েছে"); }} onClose={() => setToDelete(null)} />
    </div>
  );
}
