// Admin data layer (mutations + aggregates). Mock: mutates in-memory arrays of the running server process.
import { categories, coupons, customers, orders, products, tenants } from "./mock-data";
import { orderTotal } from "./pricing";
import type { Coupon, Customer, Order, OrderStatus, Product, Tenant } from "@repo/types";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

export type ProductInput = {
  name: string;
  slug: string;
  brand: string;
  categoryId: string;
  price: number;
  compareAt?: number;
  stock: number;
  sizes?: string[];
  description: string;
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
};

const toProduct = (input: ProductInput, base?: Product): Product => ({
  id: base?.id ?? `p${Date.now()}`,
  slug: input.slug,
  name: input.name,
  brand: input.brand,
  categoryId: input.categoryId,
  price: { amount: input.price, currency: "BDT" },
  compareAtPrice: input.compareAt ? { amount: input.compareAt, currency: "BDT" } : undefined,
  images: base?.images ?? [FALLBACK_IMG], // real image upload goes to S3/R2 later
  rating: base?.rating ?? 0,
  reviewCount: base?.reviewCount ?? 0,
  inStock: input.stock > 0,
  stock: input.stock,
  published: input.published,
  description: input.description,
  sizes: input.sizes,
  seoTitle: input.seoTitle,
  seoDescription: input.seoDescription,
  specs: {
    ব্র্যান্ড: input.brand,
    ক্যাটেগরি: categories.find((c) => c.id === input.categoryId)?.name ?? "",
    ডেলিভারি: "২–৪ কার্যদিবস",
  },
  createdAt: base?.createdAt ?? new Date().toISOString(),
});

// ---- Products
export async function listAllProducts(): Promise<Product[]> {
  return [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAnyProduct(id: string): Promise<Product | undefined> {
  return products.find((p) => p.id === id);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  if (products.some((p) => p.slug === input.slug)) throw new Error("এই স্লাগ আগে থেকেই আছে");
  const p = toProduct(input);
  products.push(p);
  return p;
}

export async function updateProduct(id: string, input: ProductInput): Promise<Product> {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("পণ্য পাওয়া যায়নি");
  products[idx] = toProduct(input, products[idx]);
  return products[idx];
}

export async function setProductPublished(id: string, published: boolean) {
  const p = products.find((x) => x.id === id);
  if (p) p.published = published;
}

export async function deleteProducts(ids: string[]) {
  for (const id of ids) {
    const idx = products.findIndex((p) => p.id === id);
    if (idx !== -1) products.splice(idx, 1);
  }
}

// ---- Categories (flat list with manual order; nested tree is the next step)
export async function listCategories() {
  return categories;
}

export async function moveCategory(id: string, dir: -1 | 1) {
  const idx = categories.findIndex((c) => c.id === id);
  const target = idx + dir;
  if (idx === -1 || target < 0 || target >= categories.length) return;
  [categories[idx], categories[target]] = [categories[target], categories[idx]];
}

// ---- Orders
export async function listOrders(): Promise<Order[]> {
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  const o = orders.find((x) => x.id === id);
  if (o) o.status = status;
}

// ---- Customers
export type CustomerRow = Customer & { orderCount: number; totalSpent: number };
export async function listCustomers(): Promise<CustomerRow[]> {
  return customers.map((c) => {
    const mine = orders.filter((o) => o.customerId === c.id && o.status !== "cancelled");
    return { ...c, orderCount: mine.length, totalSpent: mine.reduce((n, o) => n + orderTotal(o), 0) };
  });
}

// ---- Coupons
export async function listCoupons(): Promise<Coupon[]> {
  return coupons;
}

export async function createCoupon(input: Omit<Coupon, "active">) {
  if (coupons.some((c) => c.code === input.code)) throw new Error("এই কুপন কোড আগে থেকেই আছে");
  coupons.push({ ...input, active: true });
}

export async function toggleCoupon(code: string) {
  const c = coupons.find((x) => x.code === code);
  if (c) c.active = !c.active;
}

// ---- Tenants (super admin)
export async function listTenants(): Promise<Tenant[]> {
  return tenants;
}

export async function createTenant(name: string, slug: string) {
  if (tenants.some((t) => t.slug === slug)) throw new Error("এই সাবডোমেইন আগে থেকেই ব্যবহৃত");
  tenants.push({
    id: `t_${Date.now()}`,
    slug,
    name,
    logoText: name.slice(0, 2).toUpperCase(),
    theme: { brand: "100 116 139", brandFg: "255 255 255" },
    plan: "Starter",
    status: "active",
  });
}

export async function toggleTenantStatus(id: string) {
  const t = tenants.find((x) => x.id === id);
  if (t) t.status = t.status === "active" ? "suspended" : "active";
}

// ---- Dashboard aggregates
const live = () => orders.filter((o) => o.status !== "cancelled");

export async function getDashboardStats() {
  return {
    sales: live().reduce((n, o) => n + orderTotal(o), 0),
    orders: live().length,
    customers: customers.length,
    lowStock: products.filter((p) => p.published && p.stock <= 5).length,
    pending: orders.filter((o) => o.status === "pending").length,
  };
}

export async function getSalesByDay(days = 14) {
  const out: { day: string; sales: number }[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const sales = live()
      .filter((o) => o.createdAt.slice(0, 10) === key)
      .reduce((n, o) => n + orderTotal(o), 0);
    out.push({ day: `${d.getDate()}/${d.getMonth() + 1}`, sales });
  }
  return out;
}

export async function getTopProducts(limit = 5) {
  const qty = new Map<string, number>();
  for (const o of live()) for (const l of o.lines) qty.set(l.productId, (qty.get(l.productId) ?? 0) + l.qty);
  return [...qty.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id, sold]) => ({ product: products.find((p) => p.id === id), sold }))
    .filter((r): r is { product: Product; sold: number } => !!r.product);
}

export async function getLowStock(threshold = 5) {
  return products.filter((p) => p.published && p.stock <= threshold).sort((a, b) => a.stock - b.stock);
}
