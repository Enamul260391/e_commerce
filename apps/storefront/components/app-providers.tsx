"use client";
import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastProvider } from "@repo/ui";
import { TenantProvider } from "./tenant-provider";
import type { Tenant } from "@repo/types";

export function AppProviders({ tenant, children }: { tenant: Tenant; children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } } }));
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <TenantProvider tenant={tenant}>{children}</TenantProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
