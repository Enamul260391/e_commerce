import { Input, Select } from "@repo/ui";

export function FilterForm({
  brands,
  brand,
  min,
  max,
  inStock,
  sort,
  rating,
  resetHref,
}: {
  brands: string[];
  brand?: string;
  min?: number;
  max?: number;
  inStock: boolean;
  sort: string;
  rating?: number;
  resetHref: string;
}) {
  return (
    <form method="get" className="space-y-6 text-sm">
      <input type="hidden" name="sort" value={sort} />
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">ব্র্যান্ড</legend>
        <Select name="brand" defaultValue={brand ?? ""} aria-label="ব্র্যান্ড">
          <option value="">সব ব্র্যান্ড</option>
          {brands.map((b) => <option key={b} value={b}>{b}</option>)}
        </Select>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">দাম (৳)</legend>
        <div className="flex items-center gap-2">
          <Input type="number" name="min" min={0} defaultValue={min} placeholder="সর্বনিম্ন" aria-label="সর্বনিম্ন দাম" />
          <span className="text-muted">–</span>
          <Input type="number" name="max" min={0} defaultValue={max} placeholder="সর্বোচ্চ" aria-label="সর্বোচ্চ দাম" />
        </div>
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">রেটিং</legend>
        <Select name="rating" defaultValue={rating ? String(rating) : ""} aria-label="ন্যূনতম রেটিং">
          <option value="">সব রেটিং</option>
          <option value="4.5">৪.৫+ তারা</option>
          <option value="4">৪+ তারা</option>
          <option value="3">৩+ তারা</option>
        </Select>
      </fieldset>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="stock" value="1" defaultChecked={inStock} className="accent-brand" />
        শুধু স্টকে আছে
      </label>
      <div className="flex gap-3">
        <button type="submit" className="flex-1 rounded-full bg-brand py-2.5 font-semibold text-brand-fg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">প্রয়োগ</button>
        <a href={resetHref} className="rounded-full border border-line px-4 py-2.5 hover:border-ink">রিসেট</a>
      </div>
    </form>
  );
}
