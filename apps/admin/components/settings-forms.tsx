"use client";
import { useState, type FormEvent } from "react";
import { Button, Input, useToast } from "@repo/ui";
import { Field } from "@/components/field";

function save(toast: (m: string) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast("সেটিংস সংরক্ষণ করা হয়েছে (ডেমো)");
  };
}

export function StoreInfoForm() {
  const { toast } = useToast();
  const [name, setName] = useState("Desh Store");
  const [phone, setPhone] = useState("09XXXXXXXXX");
  const [email, setEmail] = useState("support@example.com");
  return (
    <form onSubmit={save(toast)} className="max-w-xl space-y-4">
      <Field label="দোকানের নাম"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="হটলাইন"><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
      <Field label="সাপোর্ট ইমেইল"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <Button type="submit">সংরক্ষণ</Button>
    </form>
  );
}

export function ThemeForm() {
  const { toast } = useToast();
  const [color, setColor] = useState("#0f766e");
  return (
    <form onSubmit={save(toast)} className="max-w-xl space-y-4">
      <Field label="ব্র্যান্ড রং" hint="স্টোরফ্রন্টের প্রধান রং। রংটি টোকেন হিসেবে সংরক্ষিত হবে।">
        <div className="flex items-center gap-3">
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-16 cursor-pointer rounded border border-line" aria-label="ব্র্যান্ড রং বাছাই" />
          <span className="font-mono text-sm">{color}</span>
          <span className="ml-auto h-8 w-24 rounded-full" style={{ backgroundColor: color }} aria-hidden />
        </div>
      </Field>
      <Button type="submit">থিম সংরক্ষণ</Button>
    </form>
  );
}

const ZONES = [
  { area: "ঢাকা সিটি", fee: 60 },
  { area: "ঢাকার বাইরে", fee: 120 },
  { area: "চট্টগ্রাম", fee: 120 },
];

export function ShippingForm() {
  const { toast } = useToast();
  const [fees, setFees] = useState(ZONES.map((z) => z.fee));
  return (
    <form onSubmit={save(toast)} className="max-w-xl space-y-4">
      {ZONES.map((z, i) => (
        <Field key={z.area} label={`${z.area} ডেলিভারি ফি (৳)`}>
          <Input inputMode="numeric" value={fees[i]} onChange={(e) => setFees((f) => f.map((x, j) => (j === i ? Number(e.target.value) || 0 : x)))} />
        </Field>
      ))}
      <Button type="submit">সংরক্ষণ</Button>
    </form>
  );
}

const METHODS = [
  { key: "cod", label: "ক্যাশ অন ডেলিভারি", on: true },
  { key: "bkash", label: "bKash", on: false },
  { key: "nagad", label: "Nagad", on: false },
  { key: "card", label: "কার্ড (SSLCommerz)", on: false },
];

export function PaymentForm() {
  const { toast } = useToast();
  const [enabled, setEnabled] = useState<Record<string, boolean>>(Object.fromEntries(METHODS.map((m) => [m.key, m.on])));
  return (
    <form onSubmit={save(toast)} className="max-w-xl space-y-3">
      {METHODS.map((m) => (
        <label key={m.key} className="flex items-center justify-between rounded-card border border-line p-4">
          <span className="font-medium">{m.label}</span>
          <input type="checkbox" className="h-5 w-5 accent-brand" checked={enabled[m.key]} onChange={(e) => setEnabled((s) => ({ ...s, [m.key]: e.target.checked }))} />
        </label>
      ))}
      <Button type="submit">সংরক্ষণ</Button>
    </form>
  );
}
