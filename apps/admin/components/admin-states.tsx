import { T } from "@repo/ui";
import { Skeleton } from "@repo/ui";

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div role="status" aria-label="লোড হচ্ছে" className="space-y-2 rounded-card border border-line p-4">
      <Skeleton className="h-5 w-1/3" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 border-t border-line pt-3">
          {Array.from({ length: cols }).map((_, j) => (
            <Skeleton key={j} className="h-4 flex-1" />
          ))}
        </div>
      ))}
      <span className="sr-only"><T k="লোড হচ্ছে…" /></span>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div role="status" aria-label="লোড হচ্ছে" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-3 rounded-card border border-line p-5">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-8 w-1/2" />
        </div>
      ))}
      <span className="sr-only"><T k="লোড হচ্ছে…" /></span>
    </div>
  );
}
