import { headers } from "next/headers";
import { getTenant } from "@repo/api-client";

// middleware.ts sets x-tenant from subdomain or ?tenant=
export async function currentTenant() {
  const h = await headers();
  return getTenant(h.get("x-tenant") ?? "desh");
}
