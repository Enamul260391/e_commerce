"use client";
import { T } from "@repo/ui";

import { useMemo, useState } from "react";
import Link from "next/link";
import { EmptyState, Input, Select } from "@repo/ui";
import { formatBDT, type CustomerRow } from "@repo/api-client";

type Sort = "name" | "spent" | "orders";

export function CustomersTable({ rows }: { rows: CustomerRow[] }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("spent");

  const visible = useMemo(() => {
    const s = q.trim().toLowerCase();
    const filtered = rows.filter((c) => !s || [c.name, c.email, c.phone].some((v) => v.toLowerCase().includes(s)));
    return [...filtered].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : sort === "orders" ? b.orderCount - a.orderCount : b.totalSpent - a.totalSpent,
    );
  }, [rows, q, sort]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="নাম, ইমেইল বা ফোন দিয়ে খুঁজুন"
          aria-label="গ্রাহক খুঁজুন"
          className="sm:max-w-xs"
        />
        <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="সাজান" className="sm:w-52">
          <option value="spent"><T k="সবচেয়ে বেশি ব্যয়" /></option>
          <option value="orders"><T k="সবচেয়ে বেশি অর্ডার" /></option>
          <option value="name"><T k="নাম অনুসারে" /></option>
        </Select>
        <p className="text-sm text-muted sm:ml-auto">{visible.length} জন গ্রাহক</p>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="কোনো গ্রাহক পাওয়া যায়নি" description="অনুসন্ধান শব্দ বদলে আবার চেষ্টা করুন।" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-line/30 text-xs text-muted">
              <tr>
                <th scope="col" className="p-3"><T k="নাম" /></th>
                <th scope="col" className="p-3"><T k="যোগাযোগ" /></th>
                <th scope="col" className="p-3 text-right"><T k="অর্ডার" /></th>
                <th scope="col" className="p-3 text-right"><T k="মোট ব্যয়" /></th>
                <th scope="col" className="p-3 text-right"><span className="sr-only"><T k="বিবরণ" /></span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((c) => (
                <tr key={c.id} className="hover:bg-line/20">
                  <td className="p-3 font-medium">{c.name}</td>
                  <td className="p-3 text-muted"><span className="block">{c.email}</span><span className="text-xs">{c.phone}</span></td>
                  <td className="p-3 text-right">{c.orderCount}</td>
                  <td className="p-3 text-right font-semibold">{formatBDT(c.totalSpent)}</td>
                  <td className="p-3 text-right">
                    <Link href={`/customers/${c.id}`} className="text-sm text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"><T k="বিবরণ" /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
