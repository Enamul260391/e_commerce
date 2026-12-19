import { T } from "@repo/ui";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder, getProductById } from "@repo/api-client";
import { formatBDT, formatDate, statusLabel } from "@repo/api-client";
import { orderTotal } from "@repo/api-client";
import { OrderTimeline } from "@/components/order-timeline";
import { Badge } from "@repo/ui";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();
  const subtotal = order.lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);

  return (
    <div className="space-y-8">
      <Link href="/account" className="text-sm text-muted hover:text-ink"><T k="← অর্ডার তালিকা" /></Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{order.id}</h1>
          <p className="text-sm text-muted">{formatDate(order.createdAt)}</p>
        </div>
        <Badge><T k={statusLabel[order.status]} /></Badge>
      </div>

      <div className="grid gap-8 md:grid-cols-[1fr_320px]">
        <section className="space-y-6">
          <div className="rounded-card border border-line p-5">
            <h2 className="mb-4 font-semibold"><T k="অর্ডারের অবস্থা" /></h2>
            <OrderTimeline status={order.status} />
          </div>
          <ul className="divide-y divide-line rounded-card border border-line">
            {order.lines.map((l) => {
              const p = getProductById(l.productId);
              if (!p) return null;
              return (
                <li key={l.productId} className="flex items-center gap-4 p-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-line/40">
                    <Image src={p.images[0]} alt={p.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-muted">{formatBDT(l.unitPrice)} × {l.qty}</p>
                  </div>
                  <p className="font-semibold">{formatBDT(l.unitPrice * l.qty)}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="h-fit space-y-4 rounded-card border border-line p-5 text-sm">
          <div>
            <p className="font-medium"><T k="ডেলিভারি ঠিকানা" /></p>
            <p className="text-muted">{order.address.name} · {order.address.phone}</p>
            <p className="text-muted">{order.address.line}, {order.address.area}, {order.address.city}</p>
          </div>
          <dl className="space-y-2 border-t border-line pt-3">
            <div className="flex justify-between"><dt className="text-muted"><T k="সাবটোটাল" /></dt><dd>{formatBDT(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted"><T k="ডেলিভারি" /></dt><dd>{order.shipping === 0 ? "ফ্রি" : formatBDT(order.shipping)}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt><T k="মোট" /></dt><dd>{formatBDT(orderTotal(order))}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
