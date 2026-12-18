"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { logout } from "@/app/actions";
import { NAV, ROLE_LABEL, type Role } from "@/lib/permissions";

export function Sidebar({ role }: { role: Role }) {
  const path = usePathname();
  const [pending, start] = useTransition();
  const items = NAV.filter((n) => n.roles.includes(role));

  return (
    <aside className="border-b border-line bg-surface print:hidden md:sticky md:top-0 md:h-screen md:overflow-y-auto md:border-b-0 md:border-r">
      <div className="flex items-center justify-between p-4 md:block">
        <div>
          <p className="font-bold">অ্যাডমিন</p>
          <p className="text-xs text-muted">{ROLE_LABEL[role]}</p>
        </div>
        <button type="button" disabled={pending} onClick={() => start(() => logout())} className="text-sm text-red-600 hover:underline md:mt-4">
          লগআউট
        </button>
      </div>
      <nav aria-label="মূল মেনু" className="flex gap-1 overflow-x-auto px-2 pb-3 md:block md:space-y-1">
        {items.map((i) => {
          const active = path === i.href || path.startsWith(i.href + "/");
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`block shrink-0 rounded-lg px-3 py-2 text-sm ${active ? "bg-brand text-brand-fg" : "hover:bg-line/50"}`}
            >
              {i.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
