import { NAV, ROLES, ROLE_LABEL } from "@/lib/permissions";
import { assertAccess } from "@/lib/session";

export default async function StaffPage() {
  await assertAccess("/staff");
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">স্টাফ ও রোল</h1>
        <p className="mt-1 text-sm text-muted">প্রতিটি রোল কোন অংশে প্রবেশ করতে পারবে। স্টাফ যোগ করা পরের ধাপে।</p>
      </div>
      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-line/30 text-xs text-muted">
            <tr><th className="p-3">অংশ</th>{ROLES.filter((r) => r !== "super").map((r) => <th key={r} className="p-3">{ROLE_LABEL[r]}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {NAV.filter((n) => !n.roles.includes("super") || n.roles.length > 1).map((n) => (
              <tr key={n.href}>
                <td className="p-3 font-medium">{n.label}</td>
                {ROLES.filter((r) => r !== "super").map((r) => (
                  <td key={r} className="p-3">{n.roles.includes(r) ? "✓" : <span className="text-muted">—</span>}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
