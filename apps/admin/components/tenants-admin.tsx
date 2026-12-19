"use client";
import { T } from "@repo/ui";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addTenant, changeTenantPlan, flipTenant } from "@/app/actions";
import type { Tenant, TenantPlan } from "@repo/types";
import { Badge, Button, ConfirmDialog, EmptyState, Input, Modal, Select, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

const PLANS: TenantPlan[] = ["Starter", "Pro", "Business"];
const schema = z.object({
  name: z.string().min(2, "দোকানের নাম লিখুন"),
  slug: z.string().regex(/^[a-z0-9-]{2,30}$/, "ছোট ইংরেজি, সংখ্যা ও - (২–৩০ অক্ষর)"),
  plan: z.enum(["Starter", "Pro", "Business"]),
});
type Values = z.infer<typeof schema>;

export function TenantsAdmin({ tenants }: { tenants: Tenant[] }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [toFlip, setToFlip] = useState<Tenant | null>(null);
  const [pending, start] = useTransition();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema), defaultValues: { name: "", slug: "", plan: "Starter" },
  });

  const run = (fn: () => Promise<void>, message: string) =>
    start(async () => {
      try { await fn(); toast(message); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });

  const onSubmit = handleSubmit((v) =>
    run(async () => { await addTenant(v.name.trim(), v.slug, v.plan); reset(); setOpen(false); }, "নতুন tenant তৈরি হয়েছে"),
  );

  const confirmFlip = () => {
    const t = toFlip;
    if (!t) return;
    run(async () => { await flipTenant(t.id); setToFlip(null); }, t.status === "active" ? "tenant স্থগিত করা হয়েছে" : "tenant আবার চালু হয়েছে");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end"><Button onClick={() => setOpen(true)}><T k="নতুন tenant" /></Button></div>

      {tenants.length === 0 ? (
        <EmptyState title="কোনো tenant নেই" description="নতুন tenant তৈরি করে প্ল্যাটফর্মে যোগ করুন।" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-line/30 text-xs text-muted">
              <tr><th scope="col" className="p-3"><T k="নাম" /></th><th scope="col" className="p-3"><T k="ডোমেইন" /></th><th scope="col" className="p-3"><T k="প্ল্যান" /></th><th scope="col" className="p-3"><T k="অবস্থা" /></th><th scope="col" className="p-3 text-right"><span className="sr-only"><T k="কাজ" /></span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tenants.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-medium"><span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-line text-xs">{t.logoText}</span>{t.name}</td>
                  <td className="p-3 font-mono text-xs">{t.slug}.platform.com</td>
                  <td className="p-3">
                    <Select
                      value={t.plan}
                      disabled={pending}
                      aria-label={`${t.name}-এর প্ল্যান`}
                      onChange={(e) => run(() => changeTenantPlan(t.id, e.target.value as TenantPlan), "প্ল্যান আপডেট হয়েছে")}
                      className="w-28 py-1.5 text-xs"
                    >
                      {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </Select>
                  </td>
                  <td className="p-3"><Badge tone={t.status === "active" ? "success" : "danger"}>{t.status === "active" ? "সক্রিয়" : "স্থগিত"}</Badge></td>
                  <td className="p-3 text-right">
                    <button type="button" disabled={pending} onClick={() => setToFlip(t)} className={t.status === "active" ? "text-red-600 hover:underline" : "text-brand hover:underline"}>
                      <T k={t.status === "active" ? "স্থগিত করুন" : "সক্রিয় করুন"} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="নতুন tenant"
        footer={<><Button variant="outline" onClick={() => setOpen(false)}><T k="বাতিল" /></Button><Button form="tenant-form" type="submit" disabled={pending}><T k="তৈরি করুন" /></Button></>}
      >
        <form id="tenant-form" onSubmit={onSubmit} noValidate className="space-y-4">
          <Field label="দোকানের নাম" error={errors.name?.message}><Input {...register("name")} /></Field>
          <Field label="সাবডোমেইন" error={errors.slug?.message}><Input {...register("slug")} placeholder="my-store" /></Field>
          <Field label="প্ল্যান"><Select {...register("plan")}>{PLANS.map((p) => <option key={p} value={p}>{p}</option>)}</Select></Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={toFlip !== null}
        title={toFlip?.status === "active" ? "tenant স্থগিত করবেন?" : "tenant আবার চালু করবেন?"}
        description={<>{toFlip?.name} <T k={toFlip?.status === "active" ? "এর স্টোরফ্রন্ট বন্ধ হয়ে যাবে।" : "এর স্টোরফ্রন্ট আবার খোলা হবে।"} /></>}
        confirmLabel={toFlip?.status === "active" ? "স্থগিত করুন" : "সক্রিয় করুন"}
        pending={pending}
        onConfirm={confirmFlip}
        onClose={() => setToFlip(null)}
      />
    </div>
  );
}
