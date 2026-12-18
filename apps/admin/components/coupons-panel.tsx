"use client";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addCoupon, flipCoupon } from "@/app/actions";
import type { Coupon } from "@repo/types";
import { Button, Input, useToast } from "@repo/ui";
import { Field } from "@/components/field";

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
  const [pending, start] = useTransition();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { code: "", type: "percent", value: "", minSubtotal: "0", label: "" },
  });

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      try {
        await addCoupon({ ...v, value: Number(v.value), minSubtotal: Number(v.minSubtotal) });
        toast("কুপন তৈরি হয়েছে");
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

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-line/30 text-xs text-muted">
            <tr><th className="p-3">কোড</th><th className="p-3">ধরন</th><th className="p-3">মান</th><th className="p-3">ন্যূনতম</th><th className="p-3">অবস্থা</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {coupons.map((c) => (
              <tr key={c.code}>
                <td className="p-3 font-mono font-medium">{c.code}</td>
                <td className="p-3">{c.type === "percent" ? "শতাংশ" : c.type === "flat" ? "নির্দিষ্ট টাকা" : "ফ্রি শিপিং"}</td>
                <td className="p-3">{c.type === "percent" ? `${c.value}%` : c.type === "flat" ? `৳${c.value}` : "—"}</td>
                <td className="p-3">৳{c.minSubtotal}</td>
                <td className="p-3">
                  <button type="button" role="switch" aria-checked={c.active} disabled={pending} onClick={() => toggle(c.code)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${c.active ? "bg-emerald-600 text-white" : "bg-line text-muted"}`}>
                    {c.active ? "সক্রিয়" : "বন্ধ"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={onSubmit} noValidate className="h-fit space-y-4 rounded-card border border-line p-5">
        <h2 className="font-semibold">নতুন কুপন</h2>
        <Field label="কোড" error={errors.code?.message}><Input {...register("code")} className="uppercase" /></Field>
        <Field label="ধরন" error={errors.type?.message}>
          <select className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm" {...register("type")}>
            <option value="percent">শতাংশ ছাড়</option>
            <option value="flat">নির্দিষ্ট টাকা ছাড়</option>
            <option value="free_shipping">ফ্রি শিপিং</option>
          </select>
        </Field>
        <Field label="মান" hint="শতাংশ বা টাকার পরিমাণ" error={errors.value?.message}><Input inputMode="numeric" {...register("value")} /></Field>
        <Field label="ন্যূনতম কেনাকাটা (৳)" error={errors.minSubtotal?.message}><Input inputMode="numeric" {...register("minSubtotal")} /></Field>
        <Field label="গ্রাহকের কাছে লেবেল" error={errors.label?.message}><Input {...register("label")} /></Field>
        <Button type="submit" className="w-full" disabled={pending}>কুপন যোগ করুন</Button>
      </form>
    </div>
  );
}
