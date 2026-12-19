"use client";
import { T } from "@repo/ui";

import { useState, type ReactNode } from "react";
import { Drawer, Button } from "@repo/ui";

// Mobile-only filter panel. The form inside is a server component passed as children.
export function FilterDrawer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <Button variant="outline" onClick={() => setOpen(true)} aria-haspopup="dialog"><T k="ফিল্টার" /></Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="ফিল্টার">
        {children}
      </Drawer>
    </div>
  );
}
