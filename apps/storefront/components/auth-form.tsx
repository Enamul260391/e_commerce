"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui";
import { Input } from "@repo/ui";

type Mode = "login" | "register" | "forgot";
const TITLES: Record<Mode, string> = { login: "লগইন", register: "নতুন অ্যাকাউন্ট", forgot: "পাসওয়ার্ড রিসেট" };

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "");
    const password = String(f.get("password") ?? "");
    if (!email.includes("@")) return setError("সঠিক ইমেইল দিন");
    if (mode !== "forgot" && password.length < 6) return setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
    setError(null);
    if (mode === "forgot") return setSent(true);
    router.push("/account"); // mock: no real auth yet
  }

  return (
    <div className="mx-auto max-w-sm space-y-6 py-8">
      <h1 className="text-2xl font-bold">{TITLES[mode]}</h1>
      {sent ? (
        <p role="status" className="text-sm text-emerald-600">আপনার ইমেইলে রিসেট লিংক পাঠানো হয়েছে।</p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {mode === "register" && (
            <label className="block space-y-1.5"><span className="text-sm font-medium">পুরো নাম</span><Input name="name" autoComplete="name" /></label>
          )}
          <label className="block space-y-1.5"><span className="text-sm font-medium">ইমেইল</span><Input name="email" type="email" autoComplete="email" /></label>
          {mode !== "forgot" && (
            <label className="block space-y-1.5"><span className="text-sm font-medium">পাসওয়ার্ড</span><Input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
          )}
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full">{mode === "login" ? "লগইন" : mode === "register" ? "অ্যাকাউন্ট খুলুন" : "রিসেট লিংক পাঠান"}</Button>
        </form>
      )}
      <div className="flex justify-between text-sm text-muted">
        {mode === "login" && <><Link href="/forgot-password" className="hover:text-ink">পাসওয়ার্ড ভুলে গেছেন?</Link><Link href="/register" className="hover:text-ink">নতুন অ্যাকাউন্ট</Link></>}
        {mode === "register" && <Link href="/login" className="hover:text-ink">আগে থেকেই অ্যাকাউন্ট আছে?</Link>}
        {mode === "forgot" && <Link href="/login" className="hover:text-ink">লগইনে ফিরুন</Link>}
      </div>
    </div>
  );
}
