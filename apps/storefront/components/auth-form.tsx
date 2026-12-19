"use client";
import { useTranslations } from "next-intl";
import { T } from "@repo/ui";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Field, Input, useToast } from "@repo/ui";

type Mode = "login" | "register" | "forgot";
const TITLES: Record<Mode, string> = { login: "লগইন", register: "নতুন অ্যাকাউন্ট", forgot: "পাসওয়ার্ড রিসেট" };

const schema = z.object({
  name: z.string().optional(),
  email: z.string().email("সঠিক ইমেইল দিন"),
  password: z.string().optional(),
}).superRefine((v, ctx) => {
  if (v.password !== undefined && v.password.length < 6) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["password"], message: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে" });
  }
});
type Values = z.infer<typeof schema>;

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(() => {
    if (mode === "forgot") { setSent(true); toast(t("রিসেট লিংক পাঠানো হয়েছে")); return; }
    toast(mode === "login" ? "স্বাগতম!" : "অ্যাকাউন্ট তৈরি হয়েছে");
    router.push("/account"); // mock auth: backend will verify credentials later
  });

  return (
    <div className="mx-auto max-w-sm space-y-6 py-8">
      <h1 className="text-2xl font-bold">{TITLES[mode]}</h1>
      {sent ? (
        <p role="status" className="text-sm text-success"><T k="আপনার ইমেইলে রিসেট লিংক পাঠানো হয়েছে।" /></p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {mode === "register" && (
            <Field label="পুরো নাম" error={errors.name?.message}><Input {...register("name")} autoComplete="name" /></Field>
          )}
          <Field label="ইমেইল" error={errors.email?.message}><Input type="email" {...register("email")} autoComplete="email" /></Field>
          {mode !== "forgot" && (
            <Field label="পাসওয়ার্ড" error={errors.password?.message}>
              <Input type="password" {...register("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} />
            </Field>
          )}
          <Button type="submit" className="w-full">{mode === "login" ? "লগইন" : mode === "register" ? "অ্যাকাউন্ট খুলুন" : "রিসেট লিংক পাঠান"}</Button>
        </form>
      )}
      <div className="flex justify-between text-sm text-muted">
        {mode === "login" && <><Link href="/forgot-password" className="hover:text-ink"><T k="পাসওয়ার্ড ভুলে গেছেন?" /></Link><Link href="/register" className="hover:text-ink"><T k="নতুন অ্যাকাউন্ট" /></Link></>}
        {mode === "register" && <Link href="/login" className="hover:text-ink"><T k="আগে থেকেই অ্যাকাউন্ট আছে?" /></Link>}
        {mode === "forgot" && <Link href="/login" className="hover:text-ink"><T k="লগইনে ফিরুন" /></Link>}
      </div>
    </div>
  );
}
