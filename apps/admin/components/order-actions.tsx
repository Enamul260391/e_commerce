"use client";
import { T } from "@repo/ui";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/app/actions";
import type { OrderStatus } from "@repo/types";
import { statusLabel } from "@repo/api-client";
import { Button, ConfirmDialog, useToast } from "@repo/ui";

const FLOW: OrderStatus[] = ["pending", "confirmed", "packed", "shipped", "delivered"];

export function OrderStatusControl({ id, status }: { id: string; status: OrderStatus }) {
  const { toast } = useToast();
  const t = useTranslations();
  const [pending, start] = useTransition();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const current = FLOW.indexOf(status);

  const go = (next: OrderStatus) =>
    start(async () => {
      try {
        await updateOrderStatus(id, next);
        toast(`${t("অবস্থা")}: ${t(statusLabel[next])}`);
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ", "error");
      }
    });

  if (status === "cancelled" || status === "delivered") {
    return <p className="text-sm text-muted"><T k="এই অর্ডারের অবস্থা আর বদলানো যাবে না।" /></p>;
  }
  const nextStep = FLOW[current + 1];
  return (
    <div className="flex flex-wrap gap-2">
      {nextStep && <Button disabled={pending} onClick={() => go(nextStep)}>{t(statusLabel[nextStep])}{t("করুন") ? ` ${t("করুন")}` : ""}</Button>}
      <Button variant="outline" disabled={pending} onClick={() => setConfirmCancel(true)} className="text-danger"><T k="বাতিল করুন" /></Button>
      <ConfirmDialog open={confirmCancel} title={t("অর্ডার বাতিল করবেন?")} description={<>{id} <T k="অর্ডারটি বাতিল করা হবে।" /></>} confirmLabel={t("বাতিল করুন")} pending={pending}
        onConfirm={() => { go("cancelled"); setConfirmCancel(false); }} onClose={() => setConfirmCancel(false)} />
    </div>
  );
}

export function PrintButton() {
  return <Button variant="outline" onClick={() => window.print()}><T k="ইনভয়েস প্রিন্ট" /></Button>;
}
