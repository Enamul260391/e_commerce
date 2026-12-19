import type { ReactNode } from "react";
import { T } from "@repo/ui";

const tr = (value: ReactNode) => (typeof value === "string" ? <T k={value} /> : value);

export function KpiCard({ label, value, hint }: { label: ReactNode; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-card border border-line p-5">
      <p className="text-sm text-muted">{tr(label)}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{tr(hint)}</p>}
    </div>
  );
}
