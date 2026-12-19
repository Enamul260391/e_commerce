"use client";
import { useTranslations } from "next-intl";
import { T } from "@repo/ui";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { searchProducts, formatBDT } from "@repo/api-client";
import { Button, Input, useToast } from "@repo/ui";

const KEY = "recent-searches";

export function SearchBox({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations();
  const [q, setQ] = useState(initialQuery);
  const [debounced, setDebounced] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { setRecent([]); } }, []);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(q), 250);
    return () => clearTimeout(id);
  }, [q]);

  // TanStack Query caches autocomplete results and dedupes keystrokes.
  const { data: suggest = [] } = useQuery({
    queryKey: ["product-search", debounced.trim()],
    queryFn: () => searchProducts(debounced),
    enabled: debounced.trim().length > 0,
    staleTime: 60_000,
  });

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

  const clearRecent = () => { localStorage.removeItem(KEY); setRecent([]); toast(t("সাম্প্রতিক সার্চ মুছে ফেলা হয়েছে")); };

  return (
    <div className="relative max-w-xl">
      <form onSubmit={submit} role="search" className="flex gap-2">
        <label htmlFor="site-search" className="sr-only"><T k="পণ্য খুঁজুন" /></label>
        <Input id="site-search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder="পণ্যের নাম, ব্র্যান্ড বা ধরন লিখুন" autoComplete="off" />
        <Button type="submit"><T k="খুঁজুন" /></Button>
      </form>

      {open && (q.trim() ? suggest.length > 0 : recent.length > 0) && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-card border border-line bg-surface shadow-lg">
          {q.trim() ? (
            <ul>
              {suggest.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.slug}`} className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-line/40">
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-line/30"><Image src={p.images[0]} alt="" fill sizes="40px" className="object-cover" /></span>
                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                    <span className="shrink-0 font-semibold text-brand">{formatBDT(p.price.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div>
              <div className="flex items-center justify-between px-4 pt-3">
                <p className="text-xs text-muted"><T k="সাম্প্রতিক সার্চ" /></p>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={clearRecent} className="text-xs text-danger hover:underline"><T k="মুছুন" /></button>
              </div>
              <ul>
                {recent.map((r) => (
                  <li key={r}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(r); router.push(`/search?q=${encodeURIComponent(r)}`); }}
                      className="block w-full px-4 py-2.5 text-left text-sm hover:bg-line/40">{r}</button>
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
