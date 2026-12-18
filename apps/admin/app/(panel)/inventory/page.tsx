import Link from "next/link";
import { getLowStock } from "@repo/api-client";
import { assertAccess } from "@/lib/session";

export default async function InventoryPage() {
  await assertAccess("/inventory");
  const low = await getLowStock(5);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ইনভেন্টরি</h1>
        <p className="mt-1 text-sm text-muted">৫ বা তার কম স্টকের পণ্য। স্টক বদলাতে পণ্য সম্পাদনা করুন।</p>
      </div>
      {low.length === 0 ? (
        <p className="rounded-card border border-dashed border-line p-10 text-center text-sm text-muted">সব পণ্যের স্টক পর্যাপ্ত আছে।</p>
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line">
          {low.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 p-4">
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-muted">{p.brand}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className={`font-semibold ${p.stock === 0 ? "text-red-600" : "text-amber-600"}`}>{p.stock === 0 ? "শেষ" : `${p.stock} টি`}</span>
                <Link href={`/products/${p.id}`} className="text-sm text-brand hover:underline">আপডেট</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
