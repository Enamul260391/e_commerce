import { T } from "@repo/ui";
import { listInventory } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { InventoryPanel } from "@/components/inventory-panel";
import { PageHeader } from "@repo/ui";

export default async function InventoryPage() {
  await assertAccess("/inventory");
  const rows = await listInventory();
  const out = rows.filter((p) => p.status === "out").length;
  const low = rows.filter((p) => p.status === "low").length;
  return (
    <div className="space-y-6">
      <PageHeader title="ইনভেন্টরি" description="স্টক দেখুন ও সরাসরি সংখ্যা আপডেট করুন।" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-line p-4"><p className="text-xs text-muted"><T k="মোট পণ্য" /></p><p className="mt-1 text-2xl font-bold">{rows.length}</p></div>
        <div className="rounded-card border border-line p-4"><p className="text-xs text-muted"><T k="কম স্টক" /></p><p className="mt-1 text-2xl font-bold text-amber-600">{low}</p></div>
        <div className="rounded-card border border-line p-4"><p className="text-xs text-muted"><T k="স্টক নেই" /></p><p className="mt-1 text-2xl font-bold text-red-600">{out}</p></div>
      </div>
      <InventoryPanel rows={rows} />
    </div>
  );
}
