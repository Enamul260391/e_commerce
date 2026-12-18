import { listCustomers, formatBDT } from "@repo/api-client";
import { assertAccess } from "@/lib/session";

export default async function CustomersPage() {
  await assertAccess("/customers");
  const rows = await listCustomers();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">গ্রাহক</h1>
      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-line/30 text-xs text-muted">
            <tr><th className="p-3">নাম</th><th className="p-3">ইমেইল</th><th className="p-3">ফোন</th><th className="p-3">অর্ডার</th><th className="p-3">মোট ব্যয়</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3">{c.phone}</td>
                <td className="p-3">{c.orderCount}</td>
                <td className="p-3">{formatBDT(c.totalSpent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
