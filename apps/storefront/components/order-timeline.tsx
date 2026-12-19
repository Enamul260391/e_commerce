import { T } from "@repo/ui";
import type { OrderStatus } from "@repo/types";

const steps: { key: OrderStatus; label: string }[] = [
  { key: "pending", label: "অর্ডার গ্রহণ করা হয়েছে" },
  { key: "confirmed", label: "অর্ডার নিশ্চিত" },
  { key: "packed", label: "প্যাক করা হয়েছে" },
  { key: "shipped", label: "পথে আছে" },
  { key: "delivered", label: "পৌঁছেছে" },
];

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") return <p className="text-sm text-red-600"><T k="এই অর্ডারটি বাতিল হয়েছে।" /></p>;
  const current = steps.findIndex((s) => s.key === status);
  return (
    <ol className="space-y-4" aria-label="অর্ডারের অবস্থা">
      {steps.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s.key} className="flex items-center gap-3">
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${done ? "bg-brand text-brand-fg" : "bg-line text-muted"}`}>{i + 1}</span>
            <span className={done ? "font-medium" : "text-muted"}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
