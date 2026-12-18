import { listCoupons } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { CouponsPanel } from "@/components/coupons-panel";

export default async function CouponsPage() {
  await assertAccess("/coupons");
  const coupons = await listCoupons();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">কুপন</h1>
      <CouponsPanel coupons={coupons} />
    </div>
  );
}
