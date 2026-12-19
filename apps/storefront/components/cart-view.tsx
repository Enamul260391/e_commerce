"use client";
import { useTranslations } from "next-intl";
import { T } from "@repo/ui";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart, cartSubtotal, lineKey } from "@/lib/cart-store";
import { applyCoupon, calcTotals, FREE_SHIPPING_THRESHOLD } from "@repo/api-client";
import { getCoupon } from "@repo/api-client";
import { formatBDT } from "@repo/api-client";
import { Button, ConfirmDialog, EmptyState, Input, Skeleton, useToast } from "@repo/ui";
import { useTenantFeature } from "./tenant-provider";

export function CartView() {
  const lines = useCart((s) => s.lines);
  const coupon = useCart((s) => s.coupon);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const setCoupon = useCart((s) => s.setCoupon);
  const [mounted, setMounted] = useState(false);
  const [code, setCode] = useState("");
  const [toRemove, setToRemove] = useState<{ key: string; name: string } | null>(null);
  const { toast } = useToast();
  const t = useTranslations();
  const couponsEnabled = useTenantFeature("coupons");

  useEffect(() => setMounted(true), []);
  // A coupon can go stale: the tenant may have coupons disabled, or an admin
  // may have deactivated it after it was saved to localStorage.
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
        title="আপনার কার্ট খালি"
        description="পছন্দের পণ্য যোগ করে শুরু করুন।"
        action={<Link href="/" className="font-semibold text-brand"><T k="কেনাকাটা শুরু করুন" /></Link>}
      />
    );
  }

  const subtotal = cartSubtotal(lines);
  const totals = calcTotals(subtotal, { coupon });
  const couponState = coupon ? applyCoupon(coupon, subtotal) : null;
  const couponEffective = !!couponState && (couponState.discount > 0 || couponState.freeShipping);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  async function applyCode() {
    const c = await getCoupon(code);
    if (!c) return toast(t("কুপন কোডটি সঠিক নয়"), "error");
    if (subtotal < c.minSubtotal) return toast(t("এই কুপনে সর্বনিম্ন {min} কেনাকাটা লাগবে", { min: formatBDT(c.minSubtotal) }), "error");
    setCoupon(c);
    toast(t("{label} প্রয়োগ হয়েছে", { label: t.has(c.label) ? t(c.label) : c.label }));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="divide-y divide-line">
        {lines.map((l) => {
          const k = lineKey(l.product.id, l.size, l.color);
          return (
            <li key={k} className="flex gap-4 py-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-card bg-line/40">
                <Image src={l.product.images[0]} alt={l.product.name} fill sizes="96px" className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <p className="font-medium">{l.product.name}</p>
                  {(l.size || l.color) && <p className="text-xs text-muted">{[l.size && `${t("সাইজ")}: ${l.size}`, l.color && `${t("রং")}: ${l.color}`].filter(Boolean).join(" · ")}</p>}
                  <p className="text-sm">{formatBDT(l.product.price.amount)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-line">
                    <button type="button" aria-label={t("কমান")} onClick={() => setQty(k, l.qty - 1)} className="p-1.5"><Minus size={14} /></button>
                    <span className="w-7 text-center text-sm" aria-live="polite">{l.qty}</span>
                    <button type="button" aria-label={t("বাড়ান")} onClick={() => setQty(k, l.qty + 1)} className="p-1.5"><Plus size={14} /></button>
                  </div>
                  <button type="button" onClick={() => setToRemove({ key: k, name: l.product.name })} className="flex items-center gap-1 text-sm text-red-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                    <Trash2 size={14} /><T k="সরান" /></button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="space-y-5 rounded-card border border-line p-5 lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-2">
          <p className="text-sm">
            {remaining > 0 ? <><T k="ফ্রি ডেলিভারির জন্য আর" /><strong>{formatBDT(remaining)}</strong><T k="বাকি" /></> : <T k="আপনি ফ্রি ডেলিভারি পাচ্ছেন 🎉" />}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <div className="h-full bg-brand transition-all motion-reduce:transition-none" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {couponsEnabled && (
          <div>
            <label htmlFor="coupon" className="text-sm font-medium"><T k="কুপন কোড" /></label>
            <div className="mt-1.5 flex gap-2">
              <Input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("যেমন SAVE10")} />
              <Button variant="outline" onClick={applyCode}><T k="প্রয়োগ" /></Button>
            </div>
          </div>
        )}

        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted"><T k="সাবটোটাল" /></dt><dd>{formatBDT(totals.subtotal)}</dd></div>
          {totals.discount > 0 && <div className="flex justify-between text-emerald-600"><dt><T k="ছাড়" /></dt><dd>−{formatBDT(totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted"><T k="ডেলিভারি" /></dt><dd>{totals.shipping === 0 ? <T k="ফ্রি" /> : formatBDT(totals.shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt><T k="মোট" /></dt><dd>{formatBDT(totals.total)}</dd></div>
        </dl>

        <Link href="/checkout" className="block w-full rounded-full bg-brand py-3 text-center font-semibold text-brand-fg hover:opacity-90"><T k="চেকআউটে যান" /></Link>
        {coupon && couponEffective && <p className="text-xs text-muted"><T k="প্রয়োগকৃত কুপন:" /> {coupon.code}</p>}
      </aside>

      <ConfirmDialog
        open={toRemove !== null}
        title="পণ্য সরান?"
        description={<>{toRemove?.name} <T k="কার্ট থেকে সরানো হবে।" /></>}
        confirmLabel="সরান"
        onConfirm={() => { if (toRemove) { remove(toRemove.key); toast(t("পণ্য সরে গেছে")); } setToRemove(null); }}
        onClose={() => setToRemove(null)}
      />
    </div>
  );
}
