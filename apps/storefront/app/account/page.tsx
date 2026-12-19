import { T } from "@repo/ui";
import Link from "next/link";
import { getCurrentCustomer, getOrdersForCustomer, formatBDT, formatDate, statusLabel, orderTotal } from "@repo/api-client";
import { Badge, EmptyState } from "@repo/ui";
import { AccountPanel } from "@/components/account-panel";

export default async function AccountPage() {
  const customer = await getCurrentCustomer();
  const orders = await getOrdersForCustomer(customer.id);

  return (
    <div className="grid gap-8 md:grid-cols-[260px_1fr]">
      <aside className="space-y-4 rounded-card border border-line p-5 text-sm">
        <div>
          <p className="font-semibold">{customer.name}</p>
          <p className="text-muted">{customer.email}</p>
          <p className="text-muted">{customer.phone}</p>
        </div>
        <div className="space-y-2">
          <Link href="/account/wishlist" className="block text-brand hover:underline"><T k="আমার উইশলিস্ট" /></Link>
          <Link href="/login" className="block text-muted hover:text-ink"><T k="লগআউট" /></Link>
        </div>
      </aside>

      <div className="space-y-10">
        <AccountPanel customer={customer} />

        <section className="space-y-4">
          <h1 className="text-2xl font-bold"><T k="আমার অর্ডার" /></h1>
          {orders.length === 0 ? (
            <EmptyState title="এখনো কোনো অর্ডার নেই" action={<Link href="/" className="font-semibold text-brand"><T k="কেনাকাটা শুরু করুন" /></Link>} />
          ) : (
            <ul className="divide-y divide-line rounded-card border border-line">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/account/orders/${o.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-line/30">
                    <div>
                      <p className="font-medium">{o.id}</p>
                      <p className="text-xs text-muted">{formatDate(o.createdAt)} · {o.lines.length} টি পণ্য</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatBDT(orderTotal(o))}</p>
                      <Badge><T k={statusLabel[o.status]} /></Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
