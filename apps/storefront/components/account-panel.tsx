"use client";
import { T } from "@repo/ui";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Address, Customer } from "@repo/types";
import { removeAddress, saveAddress, saveProfile } from "@/app/account/actions";
import { Button, ConfirmDialog, Field, Input, Modal, useToast } from "@repo/ui";

const profileSchema = z.object({
  name: z.string().min(2, "নাম লিখুন"),
  email: z.string().email("সঠিক ইমেইল দিন"),
  phone: z.string().regex(/^01\d{9}$/, "০১xxxxxxxxx ফরম্যাটে দিন"),
});
const addressSchema = z.object({
  name: z.string().min(2, "নাম লিখুন"),
  phone: z.string().regex(/^01\d{9}$/, "সঠিক ফোন দিন"),
  line: z.string().min(3, "বিস্তারিত ঠিকানা লিখুন"),
  area: z.string().min(2, "এলাকা লিখুন"),
  city: z.string().min(2, "শহর লিখুন"),
});

export function AccountPanel({ customer }: { customer: Customer }) {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [addressOpen, setAddressOpen] = useState(false);
  const [toDelete, setToDelete] = useState<number | null>(null);

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: customer.name, email: customer.email, phone: customer.phone },
  });
  const addressForm = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: { name: "", phone: "", line: "", area: "", city: "" },
  });

  const run = (fn: () => Promise<void>, message: string) =>
    start(async () => {
      try { await fn(); toast(message); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });

  const openAddress = (index?: number) => {
    setEditingIndex(index ?? null);
    addressForm.reset(index !== undefined ? customer.addresses[index] : { name: "", phone: "", line: "", area: "", city: "" });
    setAddressOpen(true);
  };

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-4 text-lg font-semibold"><T k="প্রোফাইল" /></h2>
        <form
          onSubmit={profileForm.handleSubmit((v) => run(() => saveProfile(v), "প্রোফাইল আপডেট হয়েছে"))}
          noValidate
          className="grid max-w-xl gap-4 sm:grid-cols-2"
        >
          <Field label="নাম" error={profileForm.formState.errors.name?.message}>
            <Input {...profileForm.register("name")} />
          </Field>
          <Field label="ফোন" error={profileForm.formState.errors.phone?.message}>
            <Input {...profileForm.register("phone")} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="ইমেইল" error={profileForm.formState.errors.email?.message}>
              <Input type="email" {...profileForm.register("email")} />
            </Field>
          </div>
          <Button type="submit" disabled={pending} className="w-fit"><T k="সংরক্ষণ" /></Button>
        </form>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold"><T k="ঠিকানা বই" /></h2>
          <Button variant="outline" onClick={() => openAddress()}><Plus size={16} /><T k="নতুন ঠিকানা" /></Button>
        </div>
        {customer.addresses.length === 0 ? (
          <p className="rounded-card border border-dashed border-line p-8 text-center text-sm text-muted"><T k="কোনো ঠিকানা নেই।" /></p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {customer.addresses.map((a, i) => (
              <li key={`${a.phone}-${a.line}`} className="rounded-card border border-line p-4 text-sm">
                <p className="font-medium">{a.name}</p>
                <p className="text-muted">{a.line}, {a.area}, {a.city}</p>
                <p className="text-muted">{a.phone}</p>
                <div className="mt-3 flex gap-4">
                  <button type="button" onClick={() => openAddress(i)} className="flex items-center gap-1 text-brand hover:underline"><Pencil size={14} /><T k="সম্পাদনা" /></button>
                  <button type="button" onClick={() => setToDelete(i)} className="flex items-center gap-1 text-danger hover:underline"><Trash2 size={14} /><T k="মুছুন" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={addressOpen}
        onClose={() => setAddressOpen(false)}
        title={editingIndex === null ? "নতুন ঠিকানা" : "ঠিকানা সম্পাদনা"}
        footer={<><Button variant="outline" onClick={() => setAddressOpen(false)}><T k="বাতিল" /></Button><Button form="address-form" type="submit" disabled={pending}><T k="সংরক্ষণ" /></Button></>}
      >
        <form id="address-form" onSubmit={addressForm.handleSubmit((v) => run(async () => {
          await saveAddress(v, editingIndex ?? undefined);
          setAddressOpen(false);
        }, "ঠিকানা সংরক্ষিত"))} noValidate className="space-y-4">
          {(["name", "phone", "line", "area", "city"] as const).map((key) => (
            <Field key={key} label={{ name: "নাম", phone: "ফোন", line: "বিস্তারিত ঠিকানা", area: "এলাকা", city: "শহর" }[key]} error={addressForm.formState.errors[key]?.message}>
              <Input {...addressForm.register(key)} />
            </Field>
          ))}
        </form>
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="ঠিকানা মুছে ফেলবেন?"
        confirmLabel="মুছে ফেলুন"
        pending={pending}
        onConfirm={() => { if (toDelete !== null) run(async () => { await removeAddress(toDelete); setToDelete(null); }, "ঠিকানা মুছে ফেলা হয়েছে"); }}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
