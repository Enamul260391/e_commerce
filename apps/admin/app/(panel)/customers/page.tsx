import { listCustomers } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { CustomersTable } from "@/components/customers-table";
import { PageHeader } from "@/components/page-header";

export default async function CustomersPage() {
  await assertAccess("/customers");
  const rows = await listCustomers();
  return (
    <div className="space-y-6">
      <PageHeader title="গ্রাহক" description="গ্রাহকের তথ্য, অর্ডার সংখ্যা ও মোট ব্যয় দেখুন।" />
      <CustomersTable rows={rows} />
    </div>
  );
}
