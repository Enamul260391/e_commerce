import { assertAccess } from "@/lib/session";
import { Tabs } from "@repo/ui";
import { StoreInfoForm, ThemeForm, ShippingForm, PaymentForm } from "@/components/settings-forms";

export default async function SettingsPage() {
  await assertAccess("/settings");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">সেটিংস</h1>
      <Tabs
        tabs={[
          { id: "store", label: "দোকানের তথ্য", content: <StoreInfoForm /> },
          { id: "theme", label: "থিম", content: <ThemeForm /> },
          { id: "shipping", label: "ডেলিভারি জোন", content: <ShippingForm /> },
          { id: "payment", label: "পেমেন্ট", content: <PaymentForm /> },
        ]}
      />
    </div>
  );
}
