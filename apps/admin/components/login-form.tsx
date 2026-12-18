"use client";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { login } from "@/app/actions";
import { ROLES, ROLE_LABEL } from "@/lib/permissions";
import { Button, Input, useToast } from "@repo/ui";
import { Field } from "@/components/field";

const schema = z.object({
  email: z.string().email("সঠিক ইমেইল দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের"),
  role: z.enum(ROLES),
});
type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", role: "owner" },
  });

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      await login(v.role);
      toast(`${ROLE_LABEL[v.role]} হিসেবে লগইন হয়েছে`);
      router.push("/dashboard");
      router.refresh();
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field label="ইমেইল" error={errors.email?.message}><Input type="email" autoComplete="username" {...register("email")} /></Field>
      <Field label="পাসওয়ার্ড" error={errors.password?.message} hint="ডেমো মোড: পাসওয়ার্ড যাচাই করা হয় না"><Input type="password" autoComplete="current-password" {...register("password")} /></Field>
      <Field label="রোল" error={errors.role?.message}>
        <select className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm" {...register("role")}>
          {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
        </select>
      </Field>
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "অপেক্ষা করুন…" : "লগইন"}</Button>
    </form>
  );
}
