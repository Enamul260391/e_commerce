"use client";
import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart, cartSubtotal } from "@/lib/cart-store";
import { placeDemoOrder } from "@/app/checkout/actions";
import { calcTotals, EXPRESS_FEE, SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from "@repo/api-client";
import { formatBDT } from "@repo/api-client";
import type { Address, PaymentMethod } from "@repo/types";
import { Button } from "@repo/ui";
import { Input } from "@repo/ui";
import { EmptyState } from "@repo/ui";
import { Skeleton } from "@repo/ui";

const STEPS = ["ঠিকানা", "ডেলিভারি", "পেমেন্ট", "নিশ্চিত"];
const PAYMENTS: { key: PaymentMethod; label: string; note?: string }[] = [
  { key: "cod", label: "ক্যাশ অন ডেলিভারি" },
  { key: "bkash", label: "bKash", note: "অনলাইন পেমেন্ট গেটওয়ে এখনো সংযুক্ত নয়" },
  { key: "nagad", label: "Nagad", note: "অনলাইন পেমেন্ট গেটওয়ে এখনো সংযুক্ত নয়" },
  { key: "card", label: "কার্ড (SSLCommerz)", note: "অনলাইন পেমেন্ট গেটওয়ে এখনো সংযুক্ত নয়" },
];
const emptyAddress: Address = { name: "", phone: "", line: "", area: "", city: "ঢাকা" };

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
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
  const lines = useCart((s) => s.lines);
  const coupon = useCart((s) => s.coupon);
  const clear = useCart((s) => s.clear);
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});
  const [express, setExpress] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("cod");

  useEffect(() => setMounted(true), []);

  if (!mounted) return <Skeleton className="h-64 w-full" />;
  if (lines.length === 0) {
    return (
      <EmptyState
        title="কার্ট খালি"
        description="চেকআউট করার আগে কার্টে পণ্য যোগ করুন।"
        action={<Link href="/" className="font-semibold text-brand">কেনাকাটা শুরু করুন</Link>}
      />
    );
  }

  const subtotal = cartSubtotal(lines);
  const totals = calcTotals(subtotal, { coupon, express });
  const set = (k: keyof Address) => (e: ChangeEvent<HTMLInputElement>) =>
    setAddress((a) => ({ ...a, [k]: e.target.value }));

  function validate() {
    const e: typeof errors = {};
    if (!address.name.trim()) e.name = "নাম লিখুন";
    if (!/^01[3-9]\d{8}$/.test(address.phone)) e.phone = "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)";
    if (address.line.trim().length < 5) e.line = "বাড়ি/রাস্তার বিস্তারিত লিখুন";
    if (!address.area.trim()) e.area = "এলাকা লিখুন";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (step === 0 && !validate()) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function placeOrder() {
    const id = await placeDemoOrder({
      lines: lines.map((l) => ({ productId: l.product.id, qty: l.qty, unitPrice: l.product.price.amount })),
      shipping: totals.shipping,
      discount: totals.discount,
      paymentMethod: payment,
      address,
    });
    clear();
    router.push(`/checkout/success?order=${id}`);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <ol className="grid grid-cols-4 gap-2 text-center text-xs sm:text-sm" aria-label="চেকআউট ধাপ">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined}
              className={`rounded-full px-2 py-1.5 ${i <= step ? "bg-brand text-brand-fg" : "bg-line/50 text-muted"}`}>
              {i + 1}. {label}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">ডেলিভারির ঠিকানা</h2>
              <p className="text-sm text-muted">লগইন ছাড়াই অর্ডার করতে পারবেন।</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="পুরো নাম" error={errors.name}><Input value={address.name} onChange={set("name")} autoComplete="name" /></Field>
              <Field label="মোবাইল নম্বর" error={errors.phone}><Input value={address.phone} onChange={set("phone")} type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" autoComplete="tel" /></Field>
              <div className="md:col-span-2">
                <Field label="বাড়ি / রাস্তা" error={errors.line}><Input value={address.line} onChange={set("line")} autoComplete="street-address" /></Field>
              </div>
              <Field label="এলাকা" error={errors.area}><Input value={address.area} onChange={set("area")} /></Field>
              <Field label="জেলা / শহর"><Input value={address.city} onChange={set("city")} /></Field>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">ডেলিভারি পদ্ধতি</h2>
            {[
              { key: false, title: "স্ট্যান্ডার্ড ডেলিভারি", sub: `২–৪ কার্যদিবস · ${subtotal >= FREE_SHIPPING_THRESHOLD ? "ফ্রি" : formatBDT(SHIPPING_FEE)}` },
              { key: true, title: "এক্সপ্রেস ডেলিভারি", sub: `১ কার্যদিবস · ${formatBDT(EXPRESS_FEE)}` },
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
            <h2 className="text-lg font-semibold">পেমেন্ট</h2>
            {PAYMENTS.map((p) => (
              <label key={p.key} className="flex cursor-pointer items-center justify-between rounded-card border border-line p-4 has-[:checked]:border-brand">
                <span>
                  <span className="block font-medium">{p.label}</span>
                  {p.note && <span className="block text-xs text-muted">{p.note}</span>}
                </span>
                <input type="radio" name="payment" className="accent-brand" checked={payment === p.key} onChange={() => setPayment(p.key)} />
              </label>
            ))}
          </section>
        )}

        {step === 3 && (
          <section className="space-y-4 text-sm">
            <h2 className="text-lg font-semibold">অর্ডার যাচাই করুন</h2>
            <div className="rounded-card border border-line p-4">
              <p className="font-medium">{address.name} · {address.phone}</p>
              <p className="text-muted">{address.line}, {address.area}, {address.city}</p>
            </div>
            <div className="rounded-card border border-line p-4">
              <p>ডেলিভারি: {express ? "এক্সপ্রেস" : "স্ট্যান্ডার্ড"}</p>
              <p>পেমেন্ট: {PAYMENTS.find((p) => p.key === payment)?.label}</p>
            </div>
          </section>
        )}

        <div className="flex justify-between pt-2">
          {step > 0 ? <Button variant="outline" onClick={() => setStep((s) => s - 1)}>পেছনে</Button> : <span />}
          {step < STEPS.length - 1
            ? <Button onClick={next}>পরবর্তী</Button>
            : <Button onClick={placeOrder}>অর্ডার নিশ্চিত করুন · {formatBDT(totals.total)}</Button>}
        </div>
      </div>

      <aside className="h-fit space-y-4 rounded-card border border-line p-5 lg:sticky lg:top-24">
        <h2 className="font-semibold">অর্ডার সারাংশ</h2>
        <ul className="space-y-3">
          {lines.map((l) => (
            <li key={`${l.product.id}-${l.size ?? ""}`} className="flex items-center gap-3 text-sm">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-line/40">
                <Image src={l.product.images[0]} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <span className="min-w-0 flex-1 truncate">{l.product.name}{l.size ? ` (${l.size})` : ""} × {l.qty}</span>
              <span>{formatBDT(l.product.price.amount * l.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-line pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted">সাবটোটাল</dt><dd>{formatBDT(totals.subtotal)}</dd></div>
          {totals.discount > 0 && <div className="flex justify-between text-emerald-600"><dt>ছাড়</dt><dd>−{formatBDT(totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">ডেলিভারি</dt><dd>{totals.shipping === 0 ? "ফ্রি" : formatBDT(totals.shipping)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>মোট</dt><dd>{formatBDT(totals.total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
