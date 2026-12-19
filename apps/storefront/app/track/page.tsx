import { T } from "@repo/ui";
import Link from "next/link";
import { getOrder, formatBDT, formatDate, orderTotal, statusLabel } from "@repo/api-client";
import { Button, EmptyState, Input, Badge } from "@repo/ui";
import { OrderTimeline } from "@/components/order-timeline";

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const order = id ? await getOrder(id.trim().toUpperCase()) : undefined;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold"><T k="অর্ডার ট্র্যাকিং" /></h1>
      <form action="/track" method="get" className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="track-id" className="sr-only"><T k="অর্ডার নম্বর" /></label>
        <Input id="track-id" name="id" defaultValue={id ?? ""} placeholder="ORD-1001" />
        <Button type="submit" className="shrink-0"><T k="খুঁজুন" /></Button>
      </form>
      {id && !order && <EmptyState title="অর্ডার পাওয়া যায়নি" description="অর্ডার নম্বরটি ঠিক করে আবার চেষ্টা করুন।" />}
      {order && (
        <div className="space-y-4 rounded-card border border-line p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{order.id} <Badge><T k={statusLabel[order.status]} /></Badge></p>
            <p className="text-sm text-muted">{formatDate(order.createdAt)}</p>
          </div>
          <p className="text-sm text-muted">{order.address.name} · {order.address.phone}<br />{order.address.line}, {order.address.area}, {order.address.city}</p>
          <OrderTimeline status={order.status} />
          <p className="border-t border-line pt-3 font-semibold">{formatBDT(orderTotal(order))}</p>
          <Link href={`/account/orders/${order.id}`} className="inline-block text-sm text-brand hover:underline"><T k="বিস্তারিত দেখুন" /></Link>
        </div>
      )}
    </div>
  );
}
