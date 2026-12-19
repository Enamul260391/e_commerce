"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Grid2X2, List } from "lucide-react";
import { cn } from "@repo/ui";

export function ViewToggle({ view }: { view: "grid" | "list" }) {
  const router = useRouter();
  const params = useSearchParams();
  const set = (next: "grid" | "list") => {
    const p = new URLSearchParams(params.toString());
    p.set("view", next);
    router.push(`?${p.toString()}`, { scroll: false });
  };
  return (
    <div role="group" aria-label="ভিউ" className="flex rounded-full border border-line p-1">
      {(["grid", "list"] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => set(v)}
          aria-label={v === "grid" ? "গ্রিড ভিউ" : "তালিকা ভিউ"}
          aria-pressed={view === v}
          className={cn("rounded-full p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand", view === v ? "bg-brand text-brand-fg" : "text-muted hover:text-ink")}
        >
          {v === "grid" ? <Grid2X2 size={16} /> : <List size={16} />}
        </button>
      ))}
    </div>
  );
}
