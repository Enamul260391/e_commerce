"use client";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { login } from "@/app/actions";
import { Button, Input, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

const schema = z.object({
  email: z.string().email("সঠিক ইমেইল দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের"),
});
type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations();
  const [pending, start] = useTransition();
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "owner@deshstore.example", password: "demo1234" },
  });

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      try {
        await login(v.email, v.password);
        toast(t("লগইন সফল"));
        router.push("/dashboard");
        router.refresh();
      } catch (e) {
        toast(e instanceof Error ? e.message : "লগইন ব্যর্থ", "error");
      }
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field label="ইমেইল" error={errors.email?.message}><Input type="email" autoComplete="username" {...register("email")} /></Field>
      <Field label="পাসওয়ার্ড" error={errors.password?.message} hint="ডেমো: owner@deshstore．example / demo1234">
        <Input type="password" autoComplete="current-password" {...register("password")} />
      </Field>
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "অপেক্ষা করুন…" : "লগইন"}</Button>
    </form>
  );
}
