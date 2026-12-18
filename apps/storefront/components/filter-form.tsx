import { Input } from "@repo/ui";

export function FilterForm({
  brands,
  brand,
  min,
  max,
  inStock,
  sort,
  resetHref,
}: {
  brands: string[];
  brand?: string;
  min?: number;
  max?: number;
  inStock: boolean;
  sort: string;
  resetHref: string;
}) {
  return (
    <form method="get" className="space-y-6 text-sm">
      <input type="hidden" name="sort" value={sort} />
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">ব্র্যান্ড</legend>
        <select name="brand" defaultValue={brand ?? ""} className="w-full rounded-lg border border-line bg-surface px-3 py-2.5">
          <option value="">সব ব্র্যান্ড</option>
          {brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">দাম (৳)</legend>
        <div className="flex items-center gap-2">
          <Input type="number" name="min" min={0} defaultValue={min} placeholder="সর্বনিম্ন" aria-label="সর্বনিম্ন দাম" />
          <span className="text-muted">–</span>
          <Input type="number" name="max" min={0} defaultValue={max} placeholder="সর্বোচ্চ" aria-label="সর্বোচ্চ দাম" />
        </div>
      </fieldset>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="stock" value="1" defaultChecked={inStock} className="accent-brand" />
        শুধু স্টকে আছে
      </label>
      <div className="flex gap-3">
        <button type="submit" className="flex-1 rounded-full bg-brand py-2.5 font-semibold text-brand-fg hover:opacity-90">প্রয়োগ</button>
        <a href={resetHref} className="rounded-full border border-line px-4 py-2.5 hover:border-ink">রিসেট</a>
      </div>
    </form>
  );
}
