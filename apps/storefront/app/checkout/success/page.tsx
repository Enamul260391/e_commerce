import { T } from "@repo/ui";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getOrder, formatBDT, orderTotal } from "@repo/api-client";
import { EmptyState } from "@repo/ui";
import { OrderTimeline } from "@/components/order-timeline";

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: id } = await searchParams;
  const order = id ? await getOrder(id) : undefined;
  if (!order) return <EmptyState title="অর্ডার পাওয়া যায়নি" action={<Link href="/track" className="font-semibold text-brand"><T k="অর্ডার ট্র্যাক করুন" /></Link>} />;
  return (
    <div className="mx-auto max-w-md space-y-6 py-10 text-center">
      <CheckCircle2 className="mx-auto text-success" size={56} aria-hidden />
      <h1 className="text-2xl font-bold"><T k="অর্ডার সফল হয়েছে!" /></h1>
      <p className="text-sm text-muted"><T k="অর্ডার নম্বর:" /><strong className="text-ink">{order.id}</strong> · {formatBDT(orderTotal(order))}</p>
      <div className="rounded-card border border-line p-5 text-left">
        <OrderTimeline status={order.status} />
      </div>
      <div className="flex justify-center gap-3">
        <Link href={`/account/orders/${order.id}`} className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg"><T k="অর্ডার দেখুন" /></Link>
        <Link href="/" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold"><T k="কেনাকাটা চালিয়ে যান" /></Link>
      </div>
    </div>
  );
}
