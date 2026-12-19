import { T } from "@repo/ui";
import { getTranslations } from "next-intl/server";
import { listStaff } from "@repo/api-client";
import { assertAccess } from "@/lib/session";
import { NAV, ROLES, ROLE_LABEL } from "@/lib/permissions";
import { StaffPanel } from "@/components/staff-panel";
import { PageHeader } from "@repo/ui";

export default async function StaffPage() {
  await assertAccess("/staff");
  const [members, t] = await Promise.all([listStaff(), getTranslations()]);
  const matrixRoles = ROLES.filter((r) => r !== "super");
  return (
    <div className="space-y-8">
      <PageHeader title="স্টাফ ও রোল" description="দলের সদস্য, তাদের রোল এবং অ্যাক্সেস ম্যাট্রিক্স পরিচালনা করুন।" />
      <StaffPanel members={members} />

      <section className="space-y-3">
        <h2 className="font-semibold"><T k="রোল ভিত্তিক অ্যাক্সেস" /></h2>
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-line/30 text-xs text-muted">
              <tr><th scope="col" className="p-3"><T k="অংশ" /></th>{matrixRoles.map((r) => <th key={r} scope="col" className="p-3">{t(ROLE_LABEL[r])}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {NAV.filter((n) => !n.roles.includes("super") || n.roles.length > 1).map((n) => (
                <tr key={n.href}>
                  <td className="p-3 font-medium">{t(n.label)}</td>
                  {matrixRoles.map((r) => (
                    <td key={r} className="p-3" aria-label={t(n.roles.includes(r) ? "অ্যাক্সেস আছে" : "অ্যাক্সেস নেই")}>{n.roles.includes(r) ? "✓" : <span className="text-muted">—</span>}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
