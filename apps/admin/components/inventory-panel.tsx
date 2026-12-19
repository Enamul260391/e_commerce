"use client";
import { useTranslations } from "next-intl";
import { T } from "@repo/ui";

import { useMemo, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { adjustStockAction } from "@/app/actions";
import { formatBDT, type InventoryRow } from "@repo/api-client";
import { Badge, Button, EmptyState, Input, Modal, Select, useToast } from "@repo/ui";
import { Field } from "@repo/ui";

const schema = z.object({ qty: z.string().regex(/^\d+$/, "০–৯৯৯৯ এর মধ্যে পূর্ণ সংখ্যা দিন") });
type Values = z.infer<typeof schema>;
type Filter = "all" | InventoryRow["status"];

const STATUS: Record<InventoryRow["status"], { label: string; tone: "success" | "warning" | "danger" }> = {
  in: { label: "স্টক আছে", tone: "success" },
  low: { label: "কম স্টক", tone: "warning" },
  out: { label: "স্টক নেই", tone: "danger" },
};

export function InventoryPanel({ rows }: { rows: InventoryRow[] }) {
  const { toast } = useToast();
  const t = useTranslations();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<InventoryRow | null>(null);
  const [pending, start] = useTransition();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { qty: "0" },
  });

  const visible = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((p) => (filter === "all" || p.status === filter) && (!s || [p.name, p.brand, p.slug].some((v) => v.toLowerCase().includes(s))));
  }, [rows, q, filter]);

  const open = (p: InventoryRow) => { setEditing(p); reset({ qty: String(p.stock) }); };

  const onSubmit = handleSubmit((v) => {
    if (!editing) return;
    const id = editing.id;
    start(async () => {
      try {
        await adjustStockAction(id, Number(v.qty));
        toast(t("স্টক আপডেট হয়েছে"));
        setEditing(null);
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ", "error");
      }
    });
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="পণ্য বা ব্র্যান্ড খুঁজুন" aria-label="পণ্য খুঁজুন" className="sm:max-w-xs" />
        <Select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} aria-label="স্টক অনুযায়ী ছাঁকুন" className="sm:w-52">
          <option value="all"><T k="সব অবস্থা" /></option><option value="out"><T k="স্টক নেই" /></option><option value="low"><T k="কম স্টক" /></option><option value="in"><T k="স্টক আছে" /></option>
        </Select>
        <p className="text-sm text-muted sm:ml-auto">{visible.length} টি পণ্য</p>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="কোনো পণ্য পাওয়া যায়নি" description="অনুসন্ধান বা ফিল্টার বদলে আবার চেষ্টা করুন।" />
      ) : (
        <div className="overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-line/30 text-xs text-muted">
              <tr>
                <th scope="col" className="p-3"><T k="পণ্য" /></th><th scope="col" className="p-3"><T k="মূল্য" /></th>
                <th scope="col" className="p-3 text-right"><T k="স্টক" /></th><th scope="col" className="p-3"><T k="অবস্থা" /></th>
                <th scope="col" className="p-3 text-right"><span className="sr-only"><T k="কাজ" /></span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((p) => (
                <tr key={p.id} className="hover:bg-line/20">
                  <td className="p-3"><span className="font-medium">{p.name}</span><span className="block text-xs text-muted">{p.brand} · {p.slug}</span></td>
                  <td className="p-3">{formatBDT(p.price.amount)}</td>
                  <td className="p-3 text-right font-semibold">{p.stock}</td>
                  <td className="p-3"><Badge tone={STATUS[p.status].tone}>{STATUS[p.status].label}</Badge></td>
                  <td className="p-3 text-right"><Button variant="outline" className="px-3 py-1.5 text-xs" onClick={() => open(p)}><T k="স্টক বদলান" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="স্টক আপডেট"
        footer={<><Button variant="outline" onClick={() => setEditing(null)}><T k="বাতিল" /></Button><Button form="stock-form" type="submit" disabled={pending}><T k="সংরক্ষণ" /></Button></>}
      >
        <form id="stock-form" onSubmit={onSubmit} noValidate className="space-y-3">
          <p className="text-sm text-muted">{editing?.name}</p>
          <Field label="নতুন স্টক সংখ্যা" error={errors.qty?.message}>
            <Input type="number" min={0} max={9999} inputMode="numeric" {...register("qty")} />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
