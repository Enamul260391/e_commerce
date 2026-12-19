import { T } from "@repo/ui";
import Link from "next/link";
import { getDashboardStats, getLowStock, getSalesByDay, getTopProducts, listOrders } from "@repo/api-client";
import { formatBDT, formatDate, statusLabel } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { KpiCard } from "@/components/kpi-card";
import { SalesChart } from "@/components/sales-chart";
import { Badge, EmptyState } from "@repo/ui";

export default async function DashboardPage() {
  await assertAccess("/dashboard");
  const [stats, sales, top, low, recent] = await Promise.all([
    getDashboardStats(), getSalesByDay(14), getTopProducts(5), getLowStock(5), listOrders(),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold"><T k="ড্যাশবোর্ড" /></h1>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        <KpiCard label="মোট বিক্রয়" value={formatBDT(stats.sales)} hint="বাতিল বাদে" />
        <KpiCard label="অর্ডার" value={String(stats.orders)} />
        <KpiCard label="গ্রাহক" value={String(stats.customers)} />
        <KpiCard label="অপেক্ষমাণ অর্ডার" value={String(stats.pending)} />
        <KpiCard label="কম স্টক" value={String(stats.lowStock)} hint="৫ বা তার কম" />
      </div>

      <section className="rounded-card border border-line p-5">
        <h2 className="mb-4 font-semibold"><T k="গত ১৪ দিনের বিক্রয়" /></h2>
        <SalesChart data={sales} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-card border border-line p-5">
          <h2 className="mb-3 font-semibold"><T k="সর্বাধিক বিক্রিত" /></h2>
          {top.length === 0 ? <EmptyState title="এখনো বিক্রয় নেই" /> : (
            <ol className="space-y-2 text-sm">
              {top.map((r, i) => (
                <li key={r.product.id} className="flex justify-between gap-3">
                  <span className="truncate">{i + 1}. {r.product.name}</span>
                  <span className="shrink-0 text-muted">{r.sold} টি</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-card border border-line p-5">
          <h2 className="mb-3 font-semibold"><T k="কম স্টক" /></h2>
          {low.length === 0 ? <p className="text-sm text-muted"><T k="সব পণ্যের স্টক ভালো আছে।" /></p> : (
            <ul className="space-y-2 text-sm">
              {low.map((p) => (
                <li key={p.id} className="flex justify-between gap-3">
                  <Link href={`/products/${p.id}`} className="truncate hover:underline">{p.name}</Link>
                  <span className={`shrink-0 ${p.stock === 0 ? "text-red-600" : "text-amber-600"}`}>{p.stock}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-card border border-line p-5">
          <h2 className="mb-3 font-semibold"><T k="সাম্প্রতিক অর্ডার" /></h2>
          {recent.length === 0 ? <EmptyState title="কোনো অর্ডার নেই" /> : (
            <ul className="space-y-2 text-sm">
              {recent.slice(0, 6).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3">
                  <span><Link href={`/orders/${o.id}`} className="hover:underline">{o.id}</Link><span className="block text-xs text-muted">{formatDate(o.createdAt)}</span></span>
                  <Badge><T k={statusLabel[o.status]} /></Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
