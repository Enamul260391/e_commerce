"use client";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export function Accordion({ items }: { items: { question: string; answer: ReactNode }[] }) {
  return (
    <AccordionPrimitive.Root type="single" collapsible className="divide-y divide-line rounded-card border border-line">
      {items.map((item, i) => (
        <AccordionPrimitive.Item key={item.question} value={`item-${i}`}>
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="group flex w-full items-center justify-between gap-4 p-4 text-left font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              {item.question}
              <ChevronDown size={18} className="shrink-0 transition-transform duration-fast group-data-[state=open]:rotate-180" />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-none px-4 pb-4 text-sm text-muted">
            {item.answer}
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
