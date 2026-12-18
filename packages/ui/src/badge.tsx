import type { ReactNode } from "react";

export function Badge({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-line/60 px-2.5 py-1 text-xs font-medium">{children}</span>;
}
