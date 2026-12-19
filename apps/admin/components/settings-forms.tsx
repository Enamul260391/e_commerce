"use client";
import { T } from "@repo/ui";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateDomain, updatePayments, updateShipping, updateStoreInfo, updateTheme } from "@/app/actions";
import type { PaymentMethod, StoreSettings } from "@repo/types";
import { Button, Input, Select, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

function useActionFeedback() {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<void>, message: string) =>
    start(async () => {
      try { await fn(); toast(message); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });
  return { pending, run };
}

const storeSchema = z.object({
  name: z.string().min(2, "দোকানের নাম লিখুন"),
  phone: z.string().min(7, "সঠিক ফোন নম্বর দিন"),
  email: z.string().email("সঠিক ইমেইল দিন"),
  address: z.string().min(3, "ঠিকানা লিখুন"),
  locale: z.enum(["bn", "en"]),
});

export function StoreInfoForm({ value }: { value: StoreSettings["store"] }) {
  const { pending, run } = useActionFeedback();
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof storeSchema>>({
    resolver: zodResolver(storeSchema), defaultValues: value,
  });
  return (
    <form onSubmit={handleSubmit((v) => run(() => updateStoreInfo(v), "দোকানের তথ্য সংরক্ষিত"))} noValidate className="max-w-xl space-y-4">
      <Field label="দোকানের নাম" error={errors.name?.message}><Input {...register("name")} /></Field>
      <Field label="হটলাইন" error={errors.phone?.message}><Input {...register("phone")} /></Field>
      <Field label="সাপোর্ট ইমেইল" error={errors.email?.message}><Input type="email" {...register("email")} /></Field>
      <Field label="ঠিকানা" error={errors.address?.message}><Input {...register("address")} /></Field>
      <Field label="ডিফল্ট ভাষা"><Select {...register("locale")}><option value="bn"><T k="বাংলা" /></option><option value="en">English</option></Select></Field>
      <Button type="submit" disabled={pending}><T k="সংরক্ষণ" /></Button>
    </form>
  );
}

const domainSchema = z.object({
  primary: z.string().min(3, "প্রাইমারি ডোমেইন লিখুন"),
  custom: z.union([z.literal(""), z.string().regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/, "সঠিক ডোমেইন দিন")]),
});

export function DomainForm({ value }: { value: StoreSettings["domain"] }) {
  const { pending, run } = useActionFeedback();
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof domainSchema>>({
    resolver: zodResolver(domainSchema), defaultValues: value,
  });
  return (
    <form onSubmit={handleSubmit((v) => run(() => updateDomain(v), "ডোমেইন সংরক্ষিত"))} noValidate className="max-w-xl space-y-4">
      <Field label="প্ল্যাটফর্ম সাবডোমেইন" error={errors.primary?.message}><Input {...register("primary")} /></Field>
      <Field label="কাস্টম ডোমেইন" hint="DNS CNAME সেট করার পর এখানে লিখুন। খালি রাখলে সাবডোমেইন ব্যবহার হবে।" error={errors.custom?.message}><Input {...register("custom")} placeholder="shop.example.com" /></Field>
      <Button type="submit" disabled={pending}><T k="সংরক্ষণ" /></Button>
    </form>
  );
}

// Theme tokens are stored as "R G B" strings; the color input works in hex.
const toHex = (rgb: string) => `#${rgb.split(" ").map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`;
const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

const themeSchema = z.object({
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "সঠিক রং বাছুন"),
  brandFg: z.string().regex(/^\d{1,3}( \d{1,3}){2}$/, "R G B ফরম্যাটে দিন"),
  font: z.enum(["noto-bengali", "inter"]),
});

export function ThemeForm({ value }: { value: StoreSettings["theme"] }) {
  const { pending, run } = useActionFeedback();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<z.infer<typeof themeSchema>>({
    resolver: zodResolver(themeSchema),
    defaultValues: { color: toHex(value.brand), brandFg: value.brandFg, font: value.font },
  });
  const color = watch("color");
  return (
    <form
      onSubmit={handleSubmit((v) => run(() => updateTheme({ brand: toRgb(v.color), brandFg: v.brandFg, font: v.font }), "থিম সংরক্ষিত"))}
      noValidate
      className="max-w-xl space-y-4"
    >
      <Field label="ব্র্যান্ড রং" hint="স্টোরফ্রন্টের ডিজাইন টোকেন হিসেবে সংরক্ষিত হবে।" error={errors.color?.message}>
        <div className="flex flex-wrap items-center gap-3">
          <input type="color" {...register("color")} aria-label="ব্র্যান্ড রং বাছাই" className="h-10 w-16 cursor-pointer rounded border border-line" />
          <span className="font-mono text-sm">{color}</span>
          <span className="h-8 w-24 rounded-full" style={{ backgroundColor: color }} aria-hidden />
        </div>
      </Field>
      <Field label="ব্র্যান্ড টেক্সট রং (R G B)" error={errors.brandFg?.message}><Input {...register("brandFg")} /></Field>
      <Field label="ফন্ট"><Select {...register("font")}><option value="noto-bengali">Noto Sans Bengali</option><option value="inter">Inter</option></Select></Field>
      <Button type="submit" disabled={pending}><T k="থিম সংরক্ষণ" /></Button>
    </form>
  );
}

const shippingSchema = z.object({
  freeShippingThreshold: z.string().regex(/^\d+$/, "পূর্ণ সংখ্যা দিন"),
  zones: z.array(z.object({
    id: z.string(), name: z.string().min(1, "জোনের নাম লিখুন"),
    fee: z.string().regex(/^\d+$/, "পূর্ণ সংখ্যা দিন"), codAvailable: z.boolean(),
  })),
});

export function ShippingForm({ value }: { value: StoreSettings["shipping"] }) {
  const { pending, run } = useActionFeedback();
  const { control, register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof shippingSchema>>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      freeShippingThreshold: String(value.freeShippingThreshold),
      zones: value.zones.map((z) => ({ ...z, fee: String(z.fee) })),
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "zones" });
  return (
    <form
      onSubmit={handleSubmit((v) => run(() => updateShipping({
        freeShippingThreshold: Number(v.freeShippingThreshold),
        zones: v.zones.map((z) => ({ ...z, fee: Number(z.fee) })),
      }), "ডেলিভারি সেটিংস সংরক্ষিত"))}
      noValidate
      className="max-w-xl space-y-4"
    >
      <Field label="ফ্রি শিপিং থ্রেশহোল্ড (৳)" error={errors.freeShippingThreshold?.message}><Input inputMode="numeric" {...register("freeShippingThreshold")} /></Field>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium"><T k="ডেলিভারি জোন" /></h3>
          <Button type="button" variant="outline" onClick={() => append({ id: `z_${Date.now()}`, name: "", fee: "0", codAvailable: true })}><T k="জোন যোগ করুন" /></Button>
        </div>
        {fields.map((field, i) => (
          <div key={field.id} className="grid grid-cols-1 gap-3 rounded-card border border-line p-4 sm:grid-cols-4">
            <Field label="জোন" error={errors.zones?.[i]?.name?.message}><Input {...register(`zones.${i}.name`)} /></Field>
            <Field label="ফি (৳)" error={errors.zones?.[i]?.fee?.message}><Input inputMode="numeric" {...register(`zones.${i}.fee`)} /></Field>
            <label className="flex items-center gap-2 self-end pb-2.5 text-sm"><input type="checkbox" {...register(`zones.${i}.codAvailable`)} className="h-5 w-5 accent-brand" /> COD</label>
            <Button type="button" variant="ghost" aria-label="জোন মুছুন" onClick={() => remove(i)} className="self-end"><Trash2 size={16} /></Button>
          </div>
        ))}
      </div>
      <Button type="submit" disabled={pending}><T k="সংরক্ষণ" /></Button>
    </form>
  );
}

const METHODS: { key: PaymentMethod; label: string }[] = [
  { key: "cod", label: "ক্যাশ অন ডেলিভারি" },
  { key: "bkash", label: "bKash" },
  { key: "nagad", label: "Nagad" },
  { key: "card", label: "কার্ড (SSLCommerz)" },
];
const paymentSchema = z.object({ cod: z.boolean(), bkash: z.boolean(), nagad: z.boolean(), card: z.boolean() });

export function PaymentForm({ value }: { value: StoreSettings["payments"] }) {
  const { pending, run } = useActionFeedback();
  const { register, handleSubmit } = useForm<z.infer<typeof paymentSchema>>({ resolver: zodResolver(paymentSchema), defaultValues: value });
  return (
    <form onSubmit={handleSubmit((v) => run(() => updatePayments(v), "পেমেন্ট সেটিংস সংরক্ষিত"))} className="max-w-xl space-y-3">
      {METHODS.map((m) => (
        <label key={m.key} className="flex items-center justify-between rounded-card border border-line p-4">
          <span className="font-medium">{m.label}</span>
          <input type="checkbox" {...register(m.key)} className="h-5 w-5 accent-brand" aria-label={`${m.label} সক্রিয়`} />
        </label>
      ))}
      <Button type="submit" disabled={pending}><T k="সংরক্ষণ" /></Button>
    </form>
  );
}
