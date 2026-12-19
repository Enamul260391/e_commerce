"use client";
import { T } from "@repo/ui";

import { useEffect } from "react";
import { Button } from "@repo/ui";

export default function PanelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-card border border-red-200 bg-red-50 p-8 text-center">
      <h1 className="text-lg font-semibold text-red-800"><T k="এই পেজটি লোড করা যায়নি" /></h1>
      <p className="mt-2 text-sm text-red-700"><T k="অস্থায়ী সমস্যা হতে পারে। আবার চেষ্টা করুন।" /></p>
      <div className="mt-5 flex justify-center gap-2">
        <Button variant="outline" onClick={reset}><T k="আবার চেষ্টা করুন" /></Button>
      </div>
    </div>
  );
}
