"use client";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./lib/cn";
import { T } from "./t";

// shadcn/ui-style Radix tabs: arrow-key navigation, roving tabindex and aria links.
export const TabsRoot = TabsPrimitive.Root;

export const TabsList = ({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) => (
  <TabsPrimitive.List className={cn("flex gap-1 overflow-x-auto border-b border-line", className)} {...props} />
);

export const TabsTrigger = ({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) => (
  <TabsPrimitive.Trigger
    className={cn("shrink-0 border-b-2 border-transparent px-4 py-2 text-sm text-muted transition-fast data-[state=active]:border-brand data-[state=active]:font-semibold data-[state=active]:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand", className)}
    {...props}
  />
);

export const TabsContent = ({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) => (
  <TabsPrimitive.Content className={cn("pt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand", className)} {...props} />
);

// Convenience wrapper used by existing pages.
export function Tabs({ tabs }: { tabs: { id: string; label: string; content: ReactNode }[] }) {
  return (
    <TabsRoot defaultValue={tabs[0]?.id}>
      <TabsList role="tablist">
        {tabs.map((t) => <TabsTrigger key={t.id} value={t.id}>{typeof t.label === "string" ? <T k={t.label} /> : t.label}</TabsTrigger>)}
      </TabsList>
      {tabs.map((t) => <TabsContent key={t.id} value={t.id}>{t.content}</TabsContent>)}
    </TabsRoot>
  );
}
