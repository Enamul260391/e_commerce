import { redirect } from "next/navigation";
import { getRole } from "@/lib/session";
import { Sidebar } from "@/components/sidebar";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const role = await getRole();
  if (!role) redirect("/login");
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <Sidebar role={role} />
      <main className="min-w-0 p-4 md:p-8 print:p-0">{children}</main>
    </div>
  );
}
