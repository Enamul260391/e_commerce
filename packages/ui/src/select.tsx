import type { SelectHTMLAttributes } from "react";

// React 19 passes `ref` as a normal prop, so RHF's register() works directly.
export function Select({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand ${className}`}
    >
      {children}
    </select>
  );
}
