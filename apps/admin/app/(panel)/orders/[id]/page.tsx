import { T } from "@repo/ui";
import { notFound } from "next/navigation";
import { getOrder, getProductById, formatBDT, formatDate, orderTotal, statusLabel } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { OrderStatusControl, PrintButton } from "@/components/order-actions";
import { Badge } from "@repo/ui";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await assertAccess("/orders");
  const { id } = await params;
  const o = await getOrder(id);
  if (!o) notFound();
  const subtotal = o.lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold">{o.id}</h1>
          <p className="text-sm text-muted">{formatDate(o.createdAt)} · {o.paymentMethod.toUpperCase()}</p>
        </div>
        <div className="flex items-center gap-3"><Badge><T k={statusLabel[o.status]} /></Badge><PrintButton /></div>
      </div>

      <div className="print:hidden"><OrderStatusControl id={o.id} status={o.status} /></div>

      {/* Invoice: shown on screen and used for printing */}
      <section className="space-y-6 rounded-card border border-line p-6 print:border-0 print:p-0">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-xs text-muted"><T k="ডেলিভারি ঠিকানা" /></p>
            <p className="font-medium">{o.address.name} · {o.address.phone}</p>
            <p className="text-sm text-muted">{o.address.line}, {o.address.area}, {o.address.city}</p>
          </div>
          <div className="md:text-right">
            <p className="text-xs text-muted"><T k="ইনভয়েস" /></p>
            <p className="font-medium">{o.id}</p>
            <p className="text-sm text-muted">{formatDate(o.createdAt)}</p>
          </div>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-muted">
            <tr><th className="py-2"><T k="পণ্য" /></th><th className="py-2"><T k="দাম" /></th><th className="py-2"><T k="পরিমাণ" /></th><th className="py-2 text-right"><T k="মোট" /></th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {o.lines.map((l) => (
              <tr key={l.productId}>
                <td className="py-2">{getProductById(l.productId)?.name ?? l.productId}</td>
                <td className="py-2">{formatBDT(l.unitPrice)}</td>
                <td className="py-2">{l.qty}</td>
                <td className="py-2 text-right">{formatBDT(l.unitPrice * l.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto max-w-xs space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-muted"><T k="সাবটোটাল" /></dt><dd>{formatBDT(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted"><T k="ডেলিভারি" /></dt><dd>{o.shipping === 0 ? "ফ্রি" : formatBDT(o.shipping)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between"><dt className="text-muted"><T k="ছাড়" /></dt><dd>−{formatBDT(o.discount)}</dd></div>}
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt><T k="মোট" /></dt><dd>{formatBDT(orderTotal(o))}</dd></div>
        </dl>
      </section>
    </div>
  );
}
