"use client";
import { useTransition } from "react";
import { reorderCategory } from "@/app/actions";
import { Button, useToast } from "@repo/ui";

export function CategoryReorder({ rows }: { rows: { id: string; name: string; slug: string; count: number }[] }) {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const move = (id: string, dir: -1 | 1) =>
    start(async () => {
      try {
        await reorderCategory(id, dir);
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ", "error");
      }
    });

  return (
    <ol className="divide-y divide-line rounded-card border border-line">
      {rows.map((r, i) => (
        <li key={r.id} className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="font-medium">{r.name}</p>
            <p className="text-xs text-muted">/category/{r.slug} · {r.count} টি পণ্য</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="!px-3 !py-1.5" aria-label={`${r.name} উপরে`} disabled={pending || i === 0} onClick={() => move(r.id, -1)}>↑</Button>
            <Button variant="outline" className="!px-3 !py-1.5" aria-label={`${r.name} নিচে`} disabled={pending || i === rows.length - 1} onClick={() => move(r.id, 1)}>↓</Button>
          </div>
        </li>
      ))}
    </ol>
  );
}
