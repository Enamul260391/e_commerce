"use client";
import { T, useToast } from "@repo/ui";
import { useTranslations } from "next-intl";

import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart, cartSubtotal, lineKey } from "@/lib/cart-store";
import { placeDemoOrder } from "@/app/checkout/actions";
import { calcTotals, EXPRESS_FEE, SHIPPING_FEE, FREE_SHIPPING_THRESHOLD, getCoupon } from "@repo/api-client";
import { formatBDT } from "@repo/api-client";
import type { Address, PaymentMethod } from "@repo/types";
import { Button } from "@repo/ui";
import { Input } from "@repo/ui";
import { EmptyState } from "@repo/ui";
import { Skeleton } from "@repo/ui";
import { useTenantFeature } from "./tenant-provider";

const STEPS = ["ঠিকানা", "ডেলিভারি", "পেমেন্ট", "নিশ্চিত"];
const PAYMENTS: { key: PaymentMethod; label: string; note?: string }[] = [
  { key: "cod", label: "ক্যাশ অন ডেলিভারি" },
  { key: "bkash", label: "bKash", note: "অনলাইন পেমেন্ট গেটওয়ে এখনো সংযুক্ত নয়" },
  { key: "nagad", label: "Nagad", note: "অনলাইন পেমেন্ট গেটওয়ে এখনো সংযুক্ত নয়" },
  { key: "card", label: "কার্ড (SSLCommerz)", note: "অনলাইন পেমেন্ট গেটওয়ে এখনো সংযুক্ত নয়" },
];
const emptyAddress: Address = { name: "", phone: "", line: "", area: "", city: "ঢাকা" };

function Field({ label, error, children }: { label: ReactNode; error?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {error && <span role="alert" className="block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function CheckoutFlow() {
  const router = useRouter();
  const t = useTranslations();
  const { toast } = useToast();
  const lines = useCart((s) => s.lines);
  const coupon = useCart((s) => s.coupon);
  const setCoupon = useCart((s) => s.setCoupon);
  const clear = useCart((s) => s.clear);
  const couponsEnabled = useTenantFeature("coupons");
  const [mounted, setMounted] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});
  const [express, setExpress] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("cod");

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!couponsEnabled) {
      if (coupon) setCoupon(null);
      return;
    }
    if (coupon) void getCoupon(coupon.code).then((c) => { if (!c) setCoupon(null); });
  }, [couponsEnabled, coupon, setCoupon]);

  if (!mounted) return <Skeleton className="h-64 w-full" />;
  if (lines.length === 0) {
    return (
      <EmptyState
        title="কার্ট খালি"
        description="চেকআউট করার আগে কার্টে পণ্য যোগ করুন।"
        action={<Link href="/" className="font-semibold text-brand"><T k="কেনাকাটা শুরু করুন" /></Link>}
      />
    );
  }

  const subtotal = cartSubtotal(lines);
  const totals = calcTotals(subtotal, { coupon, express });
  const set = (k: keyof Address) => (e: ChangeEvent<HTMLInputElement>) =>
    setAddress((a) => ({ ...a, [k]: e.target.value }));

  function validate() {
    const e: typeof errors = {};
    if (!address.name.trim()) e.name = t("নাম লিখুন");
    if (!/^01[3-9]\d{8}$/.test(address.phone)) e.phone = t("সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");
    if (address.line.trim().length < 5) e.line = t("বাড়ি/রাস্তার বিস্তারিত লিখুন");
    if (!address.area.trim()) e.area = t("এলাকা লিখুন");
    if (!address.city.trim()) e.city = t("জেলা / শহর লিখুন");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (step === 0 && !validate()) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function placeOrder() {
    if (placing) return;
    setPlacing(true);
    try {
      const id = await placeDemoOrder({
        lines: lines.map((l) => ({ productId: l.product.id, qty: l.qty, unitPrice: l.product.price.amount })),
        shipping: totals.shipping,
        discount: totals.discount,
        paymentMethod: payment,
        address,
      });
      clear();
      router.push(`/checkout/success?order=${id}`);
    } catch (error) {
      toast(error instanceof Error ? error.message : t("অর্ডার দেওয়া যায়নি"), "error");
      setPlacing(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <ol className="grid grid-cols-4 gap-2 text-center text-xs sm:text-sm" aria-label="চেকআউট ধাপ">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined}
              className={`rounded-full px-2 py-1.5 ${i <= step ? "bg-brand text-brand-fg" : "bg-line/50 text-muted"}`}>
              {i + 1}. <T k={label} />
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold"><T k="ডেলিভারির ঠিকানা" /></h2>
              <p className="text-sm text-muted"><T k="লগইন ছাড়াই অর্ডার করতে পারবেন।" /></p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={<T k="পুরো নাম" />} error={errors.name}><Input value={address.name} onChange={set("name")} autoComplete="name" /></Field>
              <Field label={<T k="মোবাইল নম্বর" />} error={errors.phone}><Input value={address.phone} onChange={set("phone")} type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" autoComplete="tel" /></Field>
              <div className="md:col-span-2">
                <Field label={<T k="বাড়ি / রাস্তা" />} error={errors.line}><Input value={address.line} onChange={set("line")} autoComplete="street-address" /></Field>
              </div>
              <Field label={<T k="এলাকা" />} error={errors.area}><Input value={address.area} onChange={set("area")} /></Field>
              <Field label={<T k="জেলা / শহর" />}><Input value={address.city} onChange={set("city")} /></Field>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold"><T k="ডেলিভারি পদ্ধতি" /></h2>
            {[
              { key: false, title: t("স্ট্যান্ডার্ড ডেলিভারি"), sub: `${t("২–৪ কার্যদিবস")} · ${subtotal >= FREE_SHIPPING_THRESHOLD ? t("ফ্রি") : formatBDT(SHIPPING_FEE)}` },
              { key: true, title: t("এক্সপ্রেস ডেলিভারি"), sub: `${t("১ কার্যদিবস")} · ${formatBDT(EXPRESS_FEE)}` },
            ].map((o) => (
              <label key={String(o.key)} className="flex cursor-pointer items-center justify-between rounded-card border border-line p-4 has-[:checked]:border-brand">
                <span>
                  <span className="block font-medium">{o.title}</span>
                  <span className="block text-xs text-muted">{o.sub}</span>
                </span>
                <input type="radio" name="delivery" className="accent-brand" checked={express === o.key} onChange={() => setExpress(o.key)} />
              </label>
            ))}
          </section>
        )}

        {step === 2 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold"><T k="পেমেন্ট" /></h2>
            {PAYMENTS.map((p) => (
              <label key={p.key} className="flex cursor-pointer items-center justify-between rounded-card border border-line p-4 has-[:checked]:border-brand">
                <span>
                  <span className="block font-medium"><T k={p.label} /></span>
                  {p.note && <span className="block text-xs text-muted"><T k={p.note} /></span>}
                </span>
                <input type="radio" name="payment" className="accent-brand" checked={payment === p.key} onChange={() => setPayment(p.key)} />
              </label>
            ))}
          </section>
        )}

        {step === 3 && (
          <section className="space-y-4 text-sm">
            <h2 className="text-lg font-semibold"><T k="অর্ডার যাচাই করুন" /></h2>
            <div className="rounded-card border border-line p-4">
              <p className="font-medium">{address.name} · {address.phone}</p>
              <p className="text-muted">{address.line}, {address.area}, {address.city}</p>
            </div>
            <div className="rounded-card border border-line p-4">
              <p><T k="ডেলিভারি:" /> {express ? <T k="এক্সপ্রেস" /> : <T k="স্ট্যান্ডার্ড" />}</p>
              <p><T k="পেমেন্ট:" /> <T k={PAYMENTS.find((p) => p.key === payment)?.label ?? ""} /></p>
            </div>
          </section>
        )}

        <div className="flex justify-between pt-2">
          {step > 0 ? <Button variant="outline" onClick={() => setStep((s) => s - 1)}><T k="পেছনে" /></Button> : <span />}
          {step < STEPS.length - 1
            ? <Button onClick={next}><T k="পরবর্তী" /></Button>
            : <Button disabled={placing} onClick={placeOrder}>{t("অর্ডার নিশ্চিত করুন · {total}", { total: formatBDT(totals.total) })}</Button>}
        </div>
      </div>

      <aside className="h-fit space-y-4 rounded-card border border-line p-5 lg:sticky lg:top-24">
        <h2 className="font-semibold"><T k="অর্ডার সারাংশ" /></h2>
        <ul className="space-y-3">
          {lines.map((l) => (
            <li key={lineKey(l.product.id, l.size, l.color)} className="flex items-center gap-3 text-sm">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-line/40">
                <Image src={l.product.images[0]} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <span className="min-w-0 flex-1 truncate">{l.product.name}{[l.size, l.color].filter(Boolean).length > 0 ? ` (${[l.size, l.color].filter(Boolean).join(" / ")})` : ""} × {l.qty}</span>
              <span>{formatBDT(l.product.price.amount * l.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-line pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted"><T k="সাবটোটাল" /></dt><dd>{formatBDT(totals.subtotal)}</dd></div>
          {totals.discount > 0 && <div className="flex justify-between text-emerald-600"><dt><T k="ছাড়" /></dt><dd>−{formatBDT(totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted"><T k="ডেলিভারি" /></dt><dd>{totals.shipping === 0 ? <T k="ফ্রি" /> : formatBDT(totals.shipping)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt><T k="মোট" /></dt><dd>{formatBDT(totals.total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
