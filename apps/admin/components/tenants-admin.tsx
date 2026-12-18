"use client";
import { useState, useTransition } from "react";
import { addTenant, flipTenant } from "@/app/actions";
import type { Tenant } from "@repo/types";
import { Button, Input, Modal, useToast } from "@repo/ui";

export function TenantsAdmin({ tenants }: { tenants: Tenant[] }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [pending, start] = useTransition();

  const create = () =>
    start(async () => {
      try {
        if (!name.trim() || !/^[a-z0-9-]{2,30}$/.test(slug)) throw new Error("নাম ও সাবডোমেইন সঠিক দিন");
        await addTenant(name.trim(), slug);
        toast("নতুন tenant তৈরি হয়েছে");
        setOpen(false);
        setName("");
        setSlug("");
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ", "error");
      }
    });

  const flip = (id: string) =>
    start(async () => {
      try { await flipTenant(id); } catch (e) { toast(e instanceof Error ? e.message : "ব্যর্থ", "error"); }
    });

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setOpen(true)}>নতুন tenant</Button>
      </div>

      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-line/30 text-xs text-muted">
            <tr><th className="p-3">নাম</th><th className="p-3">সাবডোমেইন</th><th className="p-3">প্ল্যান</th><th className="p-3">অবস্থা</th><th className="p-3"><span className="sr-only">কাজ</span></th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {tenants.map((t) => (
              <tr key={t.id}>
                <td className="p-3 font-medium">{t.name}</td>
                <td className="p-3 font-mono">{t.slug}.platform.com</td>
                <td className="p-3">{t.plan}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs ${t.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                    {t.status === "active" ? "সক্রিয়" : "স্থগিত"}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button type="button" disabled={pending} onClick={() => flip(t.id)} className="text-brand hover:underline">
                    {t.status === "active" ? "স্থগিত করুন" : "সক্রিয় করুন"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="নতুন tenant"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>বাতিল</Button>
            <Button disabled={pending} onClick={create}>তৈরি করুন</Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block space-y-1.5"><span className="font-medium">দোকানের নাম</span><Input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="block space-y-1.5"><span className="font-medium">সাবডোমেইন</span><Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} placeholder="my-store" /></label>
        </div>
      </Modal>
    </div>
  );
}
