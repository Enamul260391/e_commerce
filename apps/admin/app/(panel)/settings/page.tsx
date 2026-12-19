import { getStoreSettings } from "@repo/api-client";
import { Tabs } from "@repo/ui";
import { assertAccess } from "@/lib/session";
import { DomainForm, PaymentForm, ShippingForm, StoreInfoForm, ThemeForm } from "@/components/settings-forms";
import { PageHeader } from "@/components/page-header";

export default async function SettingsPage() {
  await assertAccess("/settings");
  const settings = await getStoreSettings();
  return (
    <div className="space-y-6">
      <PageHeader title="সেটিংস" description="স্টোর, ডোমেইন, থিম, ডেলিভারি ও পেমেন্ট কনফিগারেশন।" />
      <Tabs
        tabs={[
          { id: "store", label: "দোকানের তথ্য", content: <StoreInfoForm value={settings.store} /> },
          { id: "domain", label: "ডোমেইন", content: <DomainForm value={settings.domain} /> },
          { id: "theme", label: "থিম", content: <ThemeForm value={settings.theme} /> },
          { id: "shipping", label: "ডেলিভারি জোন", content: <ShippingForm value={settings.shipping} /> },
          { id: "payment", label: "পেমেন্ট", content: <PaymentForm value={settings.payments} /> },
        ]}
      />
    </div>
  );
}
