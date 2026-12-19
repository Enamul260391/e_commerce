import type { ReactNode } from "react";
import { T } from "./t";

const tr = (value: ReactNode) => (typeof value === "string" ? <T k={value} /> : value);

export function PageHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{tr(title)}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{tr(description)}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}
