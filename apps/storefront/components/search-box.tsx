"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { searchProducts } from "@repo/api-client";
import type { Product } from "@repo/types";
import { Button } from "@repo/ui";
import { Input } from "@repo/ui";

const KEY = "recent-searches";

export function SearchBox({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [suggest, setSuggest] = useState<Product[]>([]);

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
    } catch {
      setRecent([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    searchProducts(q).then((r) => active && setSuggest(r.slice(0, 5)));
    return () => {
      active = false;
    };
  }, [q]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    const next = [term, ...recent.filter((x) => x !== term)].slice(0, 5);
    localStorage.setItem(KEY, JSON.stringify(next));
    setRecent(next);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  }

  return (
    <div className="relative max-w-xl">
      <form onSubmit={submit} role="search" className="flex gap-2">
        <label htmlFor="site-search" className="sr-only">পণ্য খুঁজুন</label>
        <Input
          id="site-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="পণ্যের নাম, ব্র্যান্ড বা ধরন লিখুন"
          autoComplete="off"
        />
        <Button type="submit">খুঁজুন</Button>
      </form>

      {open && (q.trim() ? suggest.length > 0 : recent.length > 0) && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-card border border-line bg-surface shadow-lg">
          {q.trim() ? (
            <ul>
              {suggest.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.slug}`} className="block px-4 py-2.5 text-sm hover:bg-line/40">{p.name}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <div>
              <p className="px-4 pt-3 text-xs text-muted">সাম্প্রতিক সার্চ</p>
              <ul>
                {recent.map((r) => (
                  <li key={r}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setQ(r)} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-line/40">{r}</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
