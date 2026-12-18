"use client";
import { Button } from "@repo/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-4 py-16 text-center">
      <h1 className="text-xl font-semibold">কিছু একটা সমস্যা হয়েছে</h1>
      <p className="text-sm text-muted">আবার চেষ্টা করুন।</p>
      <Button onClick={reset}>আবার চেষ্টা করুন</Button>
    </div>
  );
}
