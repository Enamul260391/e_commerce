import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (page: number) => string }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1);
  return (
    <nav aria-label="পেজ নেভিগেশন" className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link href={hrefFor(page - 1)} aria-label="আগের পেজ" className="rounded-full border border-line p-2 hover:border-brand"><ChevronLeft size={16} /></Link>}
      {pages.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - pages[i - 1] > 1 && <span className="text-muted">…</span>}
          <Link
            href={hrefFor(n)}
            aria-current={n === page ? "page" : undefined}
            className={`min-w-9 rounded-full px-3 py-1.5 text-center text-sm ${n === page ? "bg-brand font-semibold text-brand-fg" : "border border-line hover:border-brand"}`}
          >{n}</Link>
        </span>
      ))}
      {page < totalPages && <Link href={hrefFor(page + 1)} aria-label="পরবর্তী পেজ" className="rounded-full border border-line p-2 hover:border-brand"><ChevronRight size={16} /></Link>}
    </nav>
  );
}
