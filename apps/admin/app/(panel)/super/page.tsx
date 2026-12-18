import { listTenants } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { TenantsAdmin } from "@/components/tenants-admin";

export default async function SuperPage() {
  await assertAccess("/super");
  const tenants = await listTenants();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">প্ল্যাটফর্ম: Tenants</h1>
        <p className="mt-1 text-sm text-muted">সব দোকান (tenant) এখানে দেখা যাবে। স্থগিত করলে ওই দোকান খোলা থাকবে না।</p>
      </div>
      <TenantsAdmin tenants={tenants} />
    </div>
  );
}
