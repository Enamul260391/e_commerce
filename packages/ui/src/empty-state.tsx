import type { ReactNode } from "react";
import { T } from "./t";

const tr = (value: ReactNode) => (typeof value === "string" ? <T k={value} /> : value);

export function EmptyState({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-line p-10 text-center">
      <p className="font-semibold">{tr(title)}</p>
      {description && <p className="mt-1 text-sm text-muted">{tr(description)}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
