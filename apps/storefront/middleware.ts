import { NextResponse, type NextRequest } from "next/server";

const TENANTS = ["desh", "urban"];

export function middleware(req: NextRequest) {
  const hostname = (req.headers.get("host") ?? "").split(":")[0];
  const parts = hostname.split(".");
  const fromSubdomain = parts.length > 2 ? parts[0] : null; // urban.example.com
  const fromQuery = req.nextUrl.searchParams.get("tenant"); // localhost?tenant=urban
  const slug = [fromQuery, fromSubdomain].find((s): s is string => !!s && TENANTS.includes(s)) ?? "desh";
  const headers = new Headers(req.headers);
  headers.set("x-tenant", slug);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
