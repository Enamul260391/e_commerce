import { T } from "@repo/ui";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatBDT, formatDate, getCustomer, getOrdersForCustomer, orderTotal, statusLabel } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { EmptyState } from "@repo/ui";
import { PageHeader } from "@repo/ui";

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await assertAccess("/customers");
  const { id } = await params;
  const customer = await getCustomer(id);
  if (!customer) notFound();
  const orders = await getOrdersForCustomer(id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.name}
        description={`${customer.email} · ${customer.phone}`}
        action={<Link href="/customers" className="text-sm text-brand hover:underline"><T k="← গ্রাহক তালিকা" /></Link>}
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-line p-4">
          <p className="text-xs text-muted"><T k="মোট অর্ডার" /></p><p className="mt-1 text-2xl font-bold">{orders.length}</p>
        </div>
        <div className="rounded-card border border-line p-4">
          <p className="text-xs text-muted"><T k="মোট ব্যয়" /></p><p className="mt-1 text-2xl font-bold">{formatBDT(orders.filter((o) => o.status !== "cancelled").reduce((n, o) => n + orderTotal(o), 0))}</p>
        </div>
        <div className="rounded-card border border-line p-4">
          <p className="text-xs text-muted"><T k="প্রথম অর্ডার" /></p><p className="mt-1 text-lg font-semibold">{orders[0] ? formatDate(orders[0].createdAt) : "—"}</p>
        </div>
      </section>

      <section className="rounded-card border border-line p-5">
        <h2 className="font-semibold"><T k="ঠিকানা বই" /></h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {customer.addresses.map((a) => (
            <li key={`${a.phone}-${a.line}`} className="rounded-lg bg-line/30 p-3 text-sm">
              <p className="font-medium">{a.name}</p>
              <p className="text-muted">{a.line}, {a.area}, {a.city}</p>
              <p className="text-muted">{a.phone}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold"><T k="অর্ডার ইতিহাস" /></h2>
        {orders.length === 0 ? (
          <EmptyState title="কোনো অর্ডার নেই" description="এই গ্রাহক এখনো কোনো অর্ডার করেননি।" />
        ) : (
          <div className="overflow-x-auto rounded-card border border-line">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-line/30 text-xs text-muted">
                <tr><th scope="col" className="p-3"><T k="অর্ডার" /></th><th scope="col" className="p-3"><T k="তারিখ" /></th><th scope="col" className="p-3"><T k="অবস্থা" /></th><th scope="col" className="p-3 text-right"><T k="মোট" /></th><th scope="col" className="p-3 text-right"><span className="sr-only"><T k="বিবরণ" /></span></th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3 font-medium">{o.id}</td>
                    <td className="p-3">{formatDate(o.createdAt)}</td>
                    <td className="p-3"><T k={statusLabel[o.status]} /></td>
                    <td className="p-3 text-right font-semibold">{formatBDT(orderTotal(o))}</td>
                    <td className="p-3 text-right"><Link href={`/orders/${o.id}`} className="text-brand hover:underline"><T k="দেখুন" /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
