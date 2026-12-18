import Link from "next/link";
import { getCurrentCustomer, getOrdersForCustomer } from "@repo/api-client";
import { formatBDT, formatDate, statusLabel } from "@repo/api-client";
import { orderTotal } from "@repo/api-client";
import { Badge } from "@repo/ui";
import { EmptyState } from "@repo/ui";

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
        <div>
          <p className="font-medium">ঠিকানা</p>
          {customer.addresses.map((a, i) => (
            <p key={i} className="text-muted">{a.line}, {a.area}, {a.city}</p>
          ))}
        </div>
        <div className="space-y-2">
          <Link href="/account/wishlist" className="block text-brand hover:underline">আমার উইশলিস্ট</Link>
          <Link href="/login" className="block text-muted hover:text-ink">লগআউট</Link>
        </div>
      </aside>

      <section className="space-y-4">
        <h1 className="text-2xl font-bold">আমার অর্ডার</h1>
        {orders.length === 0 ? (
          <EmptyState title="এখনো কোনো অর্ডার নেই" action={<Link href="/" className="font-semibold text-brand">কেনাকাটা শুরু করুন</Link>} />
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
                    <Badge>{statusLabel[o.status]}</Badge>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
