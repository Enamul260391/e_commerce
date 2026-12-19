import { T } from "@repo/ui";
import Link from "next/link";
import { listOrders, formatBDT, formatDate, orderTotal, statusLabel } from "@repo/api-client";
import type { OrderStatus } from "@repo/types";
import { assertAccess } from "@/lib/session";
import { Badge } from "@repo/ui";

const FILTERS: ("all" | OrderStatus)[] = ["all", "pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await assertAccess("/orders");
  const { status = "all" } = await searchParams;
  const all = await listOrders();
  const rows = status === "all" ? all : all.filter((o) => o.status === status);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold"><T k="অর্ডার" /></h1>
      <nav aria-label="অর্ডার ফিল্টার" className="flex flex-wrap gap-2 text-sm">
        {FILTERS.map((f) => (
          <Link
            key={f}
            href={f === "all" ? "/orders" : `/orders?status=${f}`}
            aria-current={status === f ? "page" : undefined}
            className={`rounded-full border px-3 py-1.5 ${status === f ? "border-brand bg-brand text-brand-fg" : "border-line hover:border-ink"}`}
          >
            <T k={f === "all" ? "সব" : statusLabel[f]} />
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-line/30 text-xs text-muted">
            <tr><th className="p-3"><T k="অর্ডার" /></th><th className="p-3"><T k="তারিখ" /></th><th className="p-3"><T k="ঠিকানা" /></th><th className="p-3"><T k="মোট" /></th><th className="p-3"><T k="অবস্থা" /></th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-line/20">
                <td className="p-3"><Link href={`/orders/${o.id}`} className="font-medium text-brand hover:underline">{o.id}</Link></td>
                <td className="p-3">{formatDate(o.createdAt)}</td>
                <td className="p-3">{o.address.area}, {o.address.city}</td>
                <td className="p-3">{formatBDT(orderTotal(o))}</td>
                <td className="p-3"><Badge><T k={statusLabel[o.status]} /></Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-muted"><T k="এই অবস্থায় কোনো অর্ডার নেই।" /></p>}
      </div>
    </div>
  );
}
