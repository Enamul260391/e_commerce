"use client";
import { useState, type FormEvent } from "react";
import { Input } from "@repo/ui";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  if (done) return <p className="mt-3 text-sm text-emerald-600">ধন্যবাদ, সাবস্ক্রাইব হয়েছে!</p>;
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (email.includes("@")) setDone(true);
  }
  return (
    <form onSubmit={onSubmit} className="mt-3 flex gap-2">
      <label htmlFor="newsletter" className="sr-only">ইমেইল</label>
      <Input id="newsletter" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="আপনার ইমেইল" className="rounded-full" />
      <button className="shrink-0 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-fg">সাবস্ক্রাইব</button>
    </form>
  );
}
