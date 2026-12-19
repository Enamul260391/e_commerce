import { listCoupons } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { CouponsPanel } from "@/components/coupons-panel";
import { PageHeader } from "@/components/page-header";

export default async function CouponsPage() {
  await assertAccess("/coupons");
  const coupons = await listCoupons();
  return (
    <div className="space-y-6">
      <PageHeader title="কুপন" description="ছাড়ের কোড তৈরি করুন, ব্যবহারের হার দেখুন ও চালু/বন্ধ করুন।" />
      <CouponsPanel coupons={coupons} />
    </div>
  );
}
