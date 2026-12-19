import Link from "next/link";
import { Search, User } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getCategories, listTenants } from "@repo/api-client";
import { LocaleSwitcher, T } from "@repo/ui";
import { currentTenant } from "@/lib/tenant-context";
import { setLocale } from "@/app/actions";
import { CartBadge } from "./cart-badge";

export async function Header() {
  const [tenant, categories, tenants, t] = await Promise.all([currentTenant(), getCategories(), listTenants(), getTranslations()]);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand font-bold text-brand-fg">{tenant.logoText}</span>
          <span className="font-semibold">{tenant.name}</span>
        </Link>
        <nav aria-label={t("ক্যাটেগরি")} className="ml-6 hidden gap-5 text-sm lg:flex">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="text-muted hover:text-ink"><T k={c.name} /></Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <div role="group" aria-label={t("টেন্যান্ট বদলান")} className="hidden items-center gap-1 rounded-full border border-line p-0.5 sm:flex">
            {tenants.map((t) => (
              <Link key={t.id} href={`/?tenant=${t.slug}`} aria-current={t.id === tenant.id ? "true" : undefined} title={t.name}
                className={`rounded-full px-2 py-1 text-xs font-semibold ${t.id === tenant.id ? "bg-brand text-brand-fg" : "text-muted hover:text-ink"}`}>
                {t.logoText}
              </Link>
            ))}
          </div>
          <LocaleSwitcher onChange={setLocale} />
          <Link href="/search" aria-label={t("অনুসন্ধান")} className="rounded-full p-2 hover:bg-line/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"><Search size={20} /></Link>
          <Link href="/account" aria-label={t("অ্যাকাউন্ট")} className="rounded-full p-2 hover:bg-line/50"><User size={20} /></Link>
          <CartBadge />
        </div>
      </div>
      <nav aria-label={t("ক্যাটেগরি (মোবাইল)")} className="flex gap-4 overflow-x-auto border-t border-line px-4 py-2 text-sm lg:hidden">
        {categories.map((c) => (
          <Link key={c.id} href={`/category/${c.slug}`} className="shrink-0 text-muted hover:text-ink"><T k={c.name} /></Link>
        ))}
      </nav>
    </header>
  );
}
