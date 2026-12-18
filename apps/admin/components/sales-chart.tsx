"use client";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SalesChart({ data }: { data: { day: string; sales: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="গত ১৪ দিনের বিক্রয় চার্ট">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} width={72} tickFormatter={(v) => `৳${Number(v).toLocaleString("en-IN")}`} />
          <Tooltip formatter={(v) => `৳${Number(v).toLocaleString("en-IN")}`} />
          <Area type="monotone" dataKey="sales" stroke="rgb(var(--color-brand))" fill="rgb(var(--color-brand) / 0.15)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
