"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Input, useToast } from "@repo/ui";

const schema = z.object({ email: z.string().email("সঠিক ইমেইল দিন") });
type Values = z.infer<typeof schema>;

export function NewsletterForm() {
  const { toast } = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) });
  return (
    <form
      onSubmit={handleSubmit(() => { toast("ধন্যবাদ, সাবস্ক্রাইব হয়েছে!"); reset(); })}
      noValidate
      className="mt-3 flex flex-col gap-2 sm:flex-row"
    >
      <label htmlFor="newsletter" className="sr-only">ইমেইল</label>
      <Input id="newsletter" type="email" {...register("email")} placeholder="আপনার ইমেইল" aria-invalid={!!errors.email} className="rounded-full" />
      <Button type="submit" className="shrink-0">সাবস্ক্রাইব</Button>
      {errors.email && <p role="alert" className="text-xs text-danger">{errors.email.message}</p>}
    </form>
  );
}
