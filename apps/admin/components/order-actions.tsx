"use client";
import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/app/actions";
import type { OrderStatus } from "@repo/types";
import { statusLabel } from "@repo/api-client";
import { Button, ConfirmDialog, useToast } from "@repo/ui";

const FLOW: OrderStatus[] = ["pending", "confirmed", "packed", "shipped", "delivered"];

export function OrderStatusControl({ id, status }: { id: string; status: OrderStatus }) {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const current = FLOW.indexOf(status);

  const go = (next: OrderStatus) =>
    start(async () => {
      try {
        await updateOrderStatus(id, next);
        toast(`অবস্থা: ${statusLabel[next]}`);
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ", "error");
      }
    });

  if (status === "cancelled" || status === "delivered") {
    return <p className="text-sm text-muted">এই অর্ডারের অবস্থা আর বদলানো যাবে না।</p>;
  }
  const nextStep = FLOW[current + 1];
  return (
    <div className="flex flex-wrap gap-2">
      {nextStep && <Button disabled={pending} onClick={() => go(nextStep)}>{statusLabel[nextStep]} করুন</Button>}
      <Button variant="outline" disabled={pending} onClick={() => setConfirmCancel(true)} className="text-danger">বাতিল করুন</Button>
      <ConfirmDialog open={confirmCancel} title="অর্ডার বাতিল করবেন?" description={`${id} অর্ডারটি বাতিল করা হবে।`} confirmLabel="বাতিল করুন" pending={pending}
        onConfirm={() => { go("cancelled"); setConfirmCancel(false); }} onClose={() => setConfirmCancel(false)} />
    </div>
  );
}

export function PrintButton() {
  return <Button variant="outline" onClick={() => window.print()}>ইনভয়েস প্রিন্ট</Button>;
}
