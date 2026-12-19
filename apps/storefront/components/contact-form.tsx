"use client";
import { useTranslations } from "next-intl";
import { T } from "@repo/ui";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Field, Input, Textarea, useToast } from "@repo/ui";

const schema = z.object({
  name: z.string().min(2, "নাম লিখুন"),
  email: z.string().email("সঠিক ইমেইল দিন"),
  message: z.string().min(10, "কমপক্ষে ১০ অক্ষর লিখুন"),
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const { toast } = useToast();
  const t = useTranslations();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <form onSubmit={handleSubmit(() => { toast(t("আপনার বার্তা পাঠানো হয়েছে")); reset(); })} noValidate className="grid max-w-xl gap-4">
      <Field label="নাম" error={errors.name?.message}><Input {...register("name")} /></Field>
      <Field label="ইমেইল" error={errors.email?.message}><Input type="email" {...register("email")} /></Field>
      <Field label="বার্তা" error={errors.message?.message}><Textarea rows={5} {...register("message")} /></Field>
      <Button type="submit" className="w-fit"><T k="বার্তা পাঠান" /></Button>
    </form>
  );
}
