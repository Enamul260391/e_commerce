import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ROLES, canAccess, type Role } from "./permissions";

export const COOKIE = "admin_role";

export async function getRole(): Promise<Role | null> {
  const v = (await cookies()).get(COOKIE)?.value ?? "";
  return (ROLES as readonly string[]).includes(v) ? (v as Role) : null;
}

// Used inside Server Actions: throws instead of redirecting.
export async function requireRole(allowed: Role[]): Promise<Role> {
  const r = await getRole();
  if (!r || !allowed.includes(r)) throw new Error("এই কাজের অনুমতি নেই");
  return r;
}

// Used inside pages: redirects if the role may not open the area.
export async function assertAccess(href: string): Promise<Role> {
  const r = await getRole();
  if (!r) redirect("/login");
  if (!canAccess(r, href)) redirect("/dashboard");
  return r;
}
