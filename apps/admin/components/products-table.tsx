"use client";
import { T } from "@repo/ui";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { removeProducts, togglePublish } from "@/app/actions";
import { formatBDT } from "@repo/api-client";
import { Button, Modal, useToast } from "@repo/ui";

export type ProductRow = {
  id: string; name: string; brand: string; image: string; category: string;
  price: number; stock: number; published: boolean;
};

export function ProductsTable({ rows }: { rows: ProductRow[] }) {
  const { toast } = useToast();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, start] = useTransition();

  const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggleOne = (id: string) =>
    setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(rows.map((r) => r.id)));

  function flip(r: ProductRow) {
    start(async () => {
      try {
        await togglePublish(r.id, !r.published);
        toast(r.published ? "পণ্যটি ড্রাফটে নেওয়া হয়েছে" : "পণ্যটি প্রকাশিত হয়েছে");
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ হয়েছে", "error");
      }
    });
  }

  function removeSelected() {
    start(async () => {
      try {
        await removeProducts([...selected]);
        toast(`${selected.size} টি পণ্য মুছে ফেলা হয়েছে`);
        setSelected(new Set());
      } catch (e) {
        toast(e instanceof Error ? e.message : "ব্যর্থ হয়েছে", "error");
      } finally {
        setConfirmOpen(false);
      }
    });
  }

  return (
    <div className="space-y-4">
      {selected.size > 0 && (
        <div className="flex items-center justify-between rounded-card bg-line/40 px-4 py-3 text-sm">
          <span>{selected.size} টি নির্বাচিত</span>
          <Button variant="outline" className="!py-1.5 text-red-600" onClick={() => setConfirmOpen(true)}><T k="নির্বাচিত মুছুন" /></Button>
        </div>
      )}

      <div className="overflow-x-auto rounded-card border border-line">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-line/30 text-xs text-muted">
            <tr>
              <th className="p-3"><input type="checkbox" aria-label="সব নির্বাচন" checked={allChecked} onChange={toggleAll} className="accent-brand" /></th>
              <th className="p-3"><T k="পণ্য" /></th>
              <th className="p-3"><T k="ক্যাটেগরি" /></th>
              <th className="p-3"><T k="দাম" /></th>
              <th className="p-3"><T k="স্টক" /></th>
              <th className="p-3"><T k="প্রকাশ" /></th>
              <th className="p-3"><span className="sr-only"><T k="কাজ" /></span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-line/20">
                <td className="p-3"><input type="checkbox" aria-label={`${r.name} নির্বাচন`} checked={selected.has(r.id)} onChange={() => toggleOne(r.id)} className="accent-brand" /></td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-line/40">
                      <Image src={r.image} alt="" fill sizes="40px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{r.name}</p>
                      <p className="text-xs text-muted">{r.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3">{r.category}</td>
                <td className="p-3">{formatBDT(r.price)}</td>
                <td className={`p-3 ${r.stock <= 5 ? "text-red-600" : ""}`}>{r.stock}</td>
                <td className="p-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={r.published}
                    aria-label={`${r.name} প্রকাশ`}
                    disabled={pending}
                    onClick={() => flip(r)}
                    className={`relative h-6 w-11 rounded-full transition ${r.published ? "bg-brand" : "bg-line"}`}
                  >
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${r.published ? "left-5" : "left-0.5"}`} />
                  </button>
                </td>
                <td className="p-3 text-right"><Link href={`/products/${r.id}`} className="text-brand hover:underline"><T k="সম্পাদনা" /></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-muted"><T k="কোনো পণ্য পাওয়া যায়নি।" /></p>}
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="নির্বাচিত পণ্য মুছবেন?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}><T k="বাতিল" /></Button>
            <Button className="bg-red-600 text-white" disabled={pending} onClick={removeSelected}><T k="মুছে ফেলুন" /></Button>
          </>
        }
      >
        <p><T k="এই কাজটি ফেরানো যাবে না।" /></p>
      </Modal>
    </div>
  );
}
