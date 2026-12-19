import type { ReactNode } from "react";
import { T } from "./t";

const tr = (value: ReactNode) => (typeof value === "string" ? <T k={value} /> : value);

export function Field({ label, error, hint, children }: { label: ReactNode; error?: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{tr(label)}</span>
      {children}
      {hint && !error && <span className="block text-xs text-muted">{tr(hint)}</span>}
      {error && <span role="alert" className="block text-xs text-danger">{tr(error)}</span>}
    </label>
  );
}
