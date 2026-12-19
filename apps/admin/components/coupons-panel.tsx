"use client";
import { useTranslations } from "next-intl";
import { T } from "@repo/ui";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addCoupon, flipCoupon, removeCoupon } from "@/app/actions";
import type { Coupon } from "@repo/types";
import { formatBDT } from "@repo/api-client";
import { Button, ConfirmDialog, EmptyState, Input, Select, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

const schema = z.object({
  code: z.string().regex(/^[A-Z0-9]{3,20}$/, "৩–২০ অক্ষর: বড় হাতের ইংরেজি ও সংখ্যা"),
  type: z.enum(["percent", "flat", "free_shipping"]),
  value: z.string().regex(/^\d+$/, "পূর্ণ সংখ্যা দিন"),
  minSubtotal: z.string().regex(/^\d+$/, "পূর্ণ সংখ্যা দিন"),
  label: z.string().min(2, "লেবেল লিখুন"),
});
type Values = z.infer<typeof schema>;

export function CouponsPanel({ coupons }: { coupons: Coupon[] }) {
  const { toast } = useToast();
  const t = useTranslations();
  const [pending, start] = useTransition();
  const [toDelete, setToDelete] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { code: "", type: "percent", value: "", minSubtotal: "0", label: "" },
  });

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      try {
        await addCoupon({ ...v, value: Number(v.value), minSubtotal: Number(v.minSubtotal) });
        toast(t("কুপন তৈরি হয়েছে"));
        reset();
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ", "error");
      }
    }),
  );

  const toggle = (code: string) =>
    start(async () => {
      try { await flipCoupon(code); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });

  const confirmDelete = () => {
    const code = toDelete;
    if (!code) return;
    start(async () => {
      try {
        await removeCoupon(code);
        toast(t("কুপন মুছে ফেলা হয়েছে"));
        setToDelete(null);
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ", "error");
      }
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        {coupons.length === 0 ? (
          <EmptyState title="কোনো কুপন নেই" description="নতুন কুপন তৈরি করতে ডানদিকের ফর্ম ব্যবহার করুন।" />
        ) : (
          <div className="overflow-x-auto rounded-card border border-line">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-line/30 text-xs text-muted">
                <tr>
                  <th scope="col" className="p-3"><T k="কোড" /></th><th scope="col" className="p-3"><T k="ধরন" /></th><th scope="col" className="p-3"><T k="মান" /></th>
                  <th scope="col" className="p-3"><T k="ন্যূনতম" /></th><th scope="col" className="p-3 text-right"><T k="ব্যবহার" /></th>
                  <th scope="col" className="p-3"><T k="অবস্থা" /></th><th scope="col" className="p-3 text-right"><span className="sr-only"><T k="কাজ" /></span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {coupons.map((c) => (
                  <tr key={c.code}>
                    <td className="p-3 font-mono font-medium">{c.code}</td>
                    <td className="p-3"><T k={c.type === "percent" ? "শতাংশ" : c.type === "flat" ? "নির্দিষ্ট টাকা" : "ফ্রি শিপিং"} /></td>
                    <td className="p-3">{c.type === "percent" ? `${c.value}%` : c.type === "flat" ? formatBDT(c.value) : "—"}</td>
                    <td className="p-3">{formatBDT(c.minSubtotal)}</td>
                    <td className="p-3 text-right">{c.usageCount ?? 0}</td>
                    <td className="p-3">
                      <button type="button" role="switch" aria-checked={c.active} aria-label={`${c.code} ${c.active ? "বন্ধ করুন" : "চালু করুন"}`} disabled={pending} onClick={() => toggle(c.code)}
                        className={`rounded-full px-3 py-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${c.active ? "bg-emerald-600 text-white" : "bg-line text-muted"}`}>
                        <T k={c.active ? "সক্রিয়" : "বন্ধ"} />
                      </button>
                    </td>
                    <td className="p-3 text-right">
                      <button type="button" disabled={pending} onClick={() => setToDelete(c.code)} className="text-sm text-red-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"><T k="মুছুন" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} noValidate className="h-fit space-y-4 rounded-card border border-line p-5">
        <h2 className="font-semibold"><T k="নতুন কুপন" /></h2>
        <Field label="কোড" error={errors.code?.message}><Input {...register("code")} className="uppercase" /></Field>
        <Field label="ধরন" error={errors.type?.message}>
          <Select {...register("type")}>
            <option value="percent"><T k="শতাংশ ছাড়" /></option>
            <option value="flat"><T k="নির্দিষ্ট টাকা ছাড়" /></option>
            <option value="free_shipping"><T k="ফ্রি শিপিং" /></option>
          </Select>
        </Field>
        <Field label="মান" hint="শতাংশ বা টাকার পরিমাণ" error={errors.value?.message}><Input inputMode="numeric" {...register("value")} /></Field>
        <Field label="ন্যূনতম কেনাকাটা (৳)" error={errors.minSubtotal?.message}><Input inputMode="numeric" {...register("minSubtotal")} /></Field>
        <Field label="গ্রাহকের কাছে লেবেল" error={errors.label?.message}><Input {...register("label")} /></Field>
        <Button type="submit" className="w-full" disabled={pending}><T k="কুপন যোগ করুন" /></Button>
      </form>

      <ConfirmDialog
        open={toDelete !== null}
        title="কুপন মুছে ফেলবেন?"
        description={<>{toDelete} <T k="কুপনটি মুছে ফেললে ফিরে পাবেন না।" /></>}
        confirmLabel="মুছে ফেলুন"
        pending={pending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
