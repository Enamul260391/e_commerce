"use client";
import { T } from "@repo/ui";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { changeStaffRole, flipStaff, inviteStaff, removeStaff } from "@/app/actions";
import { formatDate } from "@repo/api-client";
import { ROLE_LABEL, type Role } from "@/lib/permissions";
import type { Staff, StaffRole } from "@repo/types";
import { Badge, Button, ConfirmDialog, EmptyState, Input, Modal, Select, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

const schema = z.object({
  name: z.string().min(2, "নাম লিখুন"),
  email: z.string().email("সঠিক ইমেইল দিন"),
  phone: z.string().regex(/^01\d{9}$/, "০১xxxxxxxxx ফরম্যাটে দিন"),
  role: z.enum(["owner", "manager", "staff"]),
});
type Values = z.infer<typeof schema>;

export function StaffPanel({ members }: { members: Staff[] }) {
  const { toast } = useToast();
  const t = useTranslations();
  const [pending, start] = useTransition();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Staff | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", role: "staff" },
  });

  const run = (fn: () => Promise<void>, message: string) =>
    start(async () => {
      try { await fn(); toast(message); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });

  const onSubmit = handleSubmit((v) =>
    run(async () => { await inviteStaff(v); reset(); setInviteOpen(false); }, "স্টাফ আমন্ত্রণ পাঠানো হয়েছে"),
  );

  const confirmDelete = () => {
    const id = toDelete?.id;
    if (!id) return;
    run(async () => { await removeStaff(id); setToDelete(null); }, "স্টাফ মুছে ফেলা হয়েছে");
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button onClick={() => setInviteOpen(true)}><T k="নতুন স্টাফ" /></Button></div>
      {members.length === 0 ? (
        <EmptyState title="কোনো স্টাফ নেই" description="দলের সদস্য যোগ করতে নতুন স্টাফ বাটন ব্যবহার করুন।" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-line/30 text-xs text-muted">
              <tr><th scope="col" className="p-3"><T k="সদস্য" /></th><th scope="col" className="p-3"><T k="রোল" /></th><th scope="col" className="p-3"><T k="অবস্থা" /></th><th scope="col" className="p-3"><T k="যোগদান" /></th><th scope="col" className="p-3 text-right"><span className="sr-only"><T k="কাজ" /></span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {members.map((s) => (
                <tr key={s.id}>
                  <td className="p-3"><span className="font-medium">{s.name}</span><span className="block text-xs text-muted">{s.email} · {s.phone}</span></td>
                  <td className="p-3">
                    <Select
                      value={s.role}
                      disabled={pending}
                      aria-label={`${s.name}-এর রোল`}
                      onChange={(e) => run(() => changeStaffRole(s.id, e.target.value as StaffRole), "রোল আপডেট হয়েছে")}
                      className="w-36 py-1.5 text-xs"
                    >
                      {(["owner", "manager", "staff"] satisfies Role[]).map((r) => <option key={r} value={r}>{t(ROLE_LABEL[r])}</option>)}
                    </Select>
                  </td>
                  <td className="p-3"><Badge tone={s.active ? "success" : "neutral"}><T k={s.active ? "সক্রিয়" : "নিষ্ক্রিয়"} /></Badge></td>
                  <td className="p-3 text-muted">{formatDate(s.joinedAt)}</td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button type="button" disabled={pending} onClick={() => run(() => flipStaff(s.id), "অবস্থা বদলেছে")} className="text-brand hover:underline"><T k={s.active ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"} /></button>
                    <span className="mx-2 text-line">|</span>
                    <button type="button" onClick={() => setToDelete(s)} className="text-red-600 hover:underline"><T k="মুছুন" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="নতুন স্টাফ আমন্ত্রণ"
        footer={<><Button variant="outline" onClick={() => setInviteOpen(false)}><T k="বাতিল" /></Button><Button form="invite-form" type="submit" disabled={pending}><T k="পাঠান" /></Button></>}
      >
        <form id="invite-form" onSubmit={onSubmit} noValidate className="space-y-4">
          <Field label="নাম" error={errors.name?.message}><Input {...register("name")} /></Field>
          <Field label="ইমেইল" error={errors.email?.message}><Input type="email" {...register("email")} /></Field>
          <Field label="ফোন" error={errors.phone?.message}><Input inputMode="tel" {...register("phone")} placeholder="01XXXXXXXXX" /></Field>
          <Field label="রোল">
            <Select {...register("role")}><option value="staff"><T k="স্টাফ" /></option><option value="manager"><T k="ম্যানেজার" /></option><option value="owner"><T k="মালিক" /></option></Select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="স্টাফ মুছে ফেলবেন?"
        description={<>{toDelete?.name} <T k="অ্যাক্সেস হারাবেন।" /></>}
        confirmLabel="মুছে ফেলুন"
        pending={pending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
