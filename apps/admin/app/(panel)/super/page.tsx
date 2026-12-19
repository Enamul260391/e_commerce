import { T } from "@repo/ui";
import { listTenants } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { TenantsAdmin } from "@/components/tenants-admin";
import { PageHeader } from "@repo/ui";

export default async function SuperPage() {
  await assertAccess("/super");
  const tenants = await listTenants();
  const active = tenants.filter((t) => t.status === "active").length;
  return (
    <div className="space-y-6">
      <PageHeader title="প্ল্যাটফর্ম: Tenants" description="সব দোকান, তাদের প্ল্যান ও স্ট্যাটাস পরিচালনা করুন। স্থগিত করলে ওই দোকান খোলা থাকবে না।" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-line p-4"><p className="text-xs text-muted"><T k="মোট tenant" /></p><p className="mt-1 text-2xl font-bold">{tenants.length}</p></div>
        <div className="rounded-card border border-line p-4"><p className="text-xs text-muted"><T k="সক্রিয়" /></p><p className="mt-1 text-2xl font-bold text-emerald-600">{active}</p></div>
        <div className="rounded-card border border-line p-4"><p className="text-xs text-muted"><T k="স্থগিত" /></p><p className="mt-1 text-2xl font-bold text-red-600">{tenants.length - active}</p></div>
      </div>
      <TenantsAdmin tenants={tenants} />
    </div>
  );
}
