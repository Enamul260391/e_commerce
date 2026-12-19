"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./lib/cn";

// shadcn/ui-style sheet, used for the mobile cart drawer. Radix supplies the
// focus trap, Escape handling, aria-modal and focus return.
export function Sheet({ open, onOpenChange, title, side = "right", children }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  side?: "left" | "right";
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in" />
        <Dialog.Content
          className={cn(
            "fixed inset-y-0 z-50 flex w-[min(92vw,26rem)] flex-col bg-surface shadow-lg focus:outline-none",
            side === "right" ? "right-0" : "left-0",
          )}
        >
          <div className="flex items-center justify-between border-b border-line p-4">
            <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
            <Dialog.Close aria-label="বন্ধ করুন" className="rounded p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              <X size={20} />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
