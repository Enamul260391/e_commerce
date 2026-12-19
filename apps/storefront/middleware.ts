import { NextResponse, type NextRequest } from "next/server";
import { CUSTOM_DOMAINS, DEFAULT_TENANT, KNOWN_TENANTS } from "@repo/config";

const isKnown = (value: string | null | undefined): value is string => !!value && KNOWN_TENANTS.includes(value);

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const fromCustomDomain = CUSTOM_DOMAINS[host];
  // urban.example.com / desh.localhost:3000 style subdomains.
  const parts = host.split(".");
  const fromSubdomain = parts.length > 2 && !host.endsWith(".vercel.app") ? parts[0] : null;
  const fromQuery = req.nextUrl.searchParams.get("tenant");
  const fromCookie = req.cookies.get("tenant")?.value;

  const slug = [fromCustomDomain, fromQuery, fromSubdomain, fromCookie].find(isKnown) ?? DEFAULT_TENANT;

  const headers = new Headers(req.headers);
  headers.set("x-tenant", slug);
  const res = NextResponse.next({ request: { headers } });
  // Persist an explicit ?tenant= switch so it survives navigation.
  if (isKnown(fromQuery) && fromQuery !== req.cookies.get("tenant")?.value) {
    res.cookies.set("tenant", fromQuery, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
