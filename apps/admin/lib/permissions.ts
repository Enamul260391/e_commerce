// Client-safe: role names and which navigation area each role may open.
export const ROLES = ["owner", "manager", "staff", "super"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  owner: "মালিক",
  manager: "ম্যানেজার",
  staff: "স্টাফ",
  super: "প্ল্যাটফর্ম অ্যাডমিন",
};

export const NAV: { href: string; label: string; roles: Role[] }[] = [
  { href: "/dashboard", label: "ড্যাশবোর্ড", roles: ["owner", "manager", "staff"] },
  { href: "/orders", label: "অর্ডার", roles: ["owner", "manager", "staff"] },
  { href: "/products", label: "পণ্য", roles: ["owner", "manager", "staff"] },
  { href: "/inventory", label: "ইনভেন্টরি", roles: ["owner", "manager", "staff"] },
  { href: "/categories", label: "ক্যাটেগরি", roles: ["owner", "manager"] },
  { href: "/customers", label: "গ্রাহক", roles: ["owner", "manager"] },
  { href: "/coupons", label: "কুপন", roles: ["owner", "manager"] },
  { href: "/banners", label: "ব্যানার ও CMS", roles: ["owner", "manager"] },
  { href: "/staff", label: "স্টাফ ও রোল", roles: ["owner"] },
  { href: "/settings", label: "সেটিংস", roles: ["owner"] },
  { href: "/super", label: "Tenants", roles: ["super"] },
];

export const canAccess = (role: Role, href: string) =>
  NAV.find((n) => href === n.href || href.startsWith(n.href + "/"))?.roles.includes(role) ?? false;
