import { listBanners, listCmsPages } from "@repo/api-client";
import { Tabs } from "@repo/ui";
import { assertAccess } from "@/lib/session";
import { BannersPanel } from "@/components/banners-panel";
import { CmsPanel } from "@/components/cms-panel";
import { PageHeader } from "@/components/page-header";

export default async function BannersPage() {
  await assertAccess("/banners");
  const [banners, pages] = await Promise.all([listBanners(), listCmsPages()]);
  return (
    <div className="space-y-6">
      <PageHeader title="ব্যানার ও CMS" description="হোম পেজের ব্যানার এবং about/contact/FAQ-এর মতো স্ট্যাটিক পেজ পরিচালনা করুন।" />
      <Tabs
        tabs={[
          { id: "banners", label: "ব্যানার", content: <BannersPanel banners={banners} /> },
          { id: "pages", label: "CMS পেজ", content: <CmsPanel pages={pages} /> },
        ]}
      />
    </div>
  );
}
