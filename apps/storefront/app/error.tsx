"use client";
import { T } from "@repo/ui";

import { Button } from "@repo/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-4 py-16 text-center">
      <h1 className="text-xl font-semibold"><T k="কিছু একটা সমস্যা হয়েছে" /></h1>
      <p className="text-sm text-muted"><T k="আবার চেষ্টা করুন।" /></p>
      <Button onClick={reset}><T k="আবার চেষ্টা করুন" /></Button>
    </div>
  );
}
