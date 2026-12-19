// Admin data layer (mutations + aggregates). Mock: mutates in-memory arrays of the running server process.
import { banners, categories, cmsPages, coupons, customers, orders, products, staff, storeSettings, tenants } from "./mock-data";
import { orderTotal } from "./pricing";
import type {
  Banner, BannerPosition, CmsPage, Coupon, Customer, Order, OrderStatus, Product, Staff, StaffRole,
  StoreSettings, Tenant, TenantPlan,
} from "@repo/types";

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
  colors?: string[];
  variants?: Product["variants"];
  images?: string[];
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
  images: input.images?.length ? input.images : base?.images ?? [FALLBACK_IMG], // demo uploads live in /public/uploads
  rating: base?.rating ?? 0,
  reviewCount: base?.reviewCount ?? 0,
  inStock: input.stock > 0,
  stock: input.stock,
  published: input.published,
  description: input.description,
  sizes: input.sizes,
  colors: input.colors ?? base?.colors,
  variants: input.variants ?? base?.variants,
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

export type CategoryInput = { name: string; slug: string; parentId?: string };
export async function createCategory(input: CategoryInput) {
  if (categories.some((c) => c.slug === input.slug)) throw new Error("এই স্লাগ আগে থেকেই আছে");
  categories.push({ ...input, id: `c_${Date.now()}`, image: categories[0]?.image ?? "" });
}

export async function deleteCategory(id: string) {
  if (categories.some((c) => c.parentId === id)) throw new Error("আগে শিশু ক্যাটেগরি সরান");
  const idx = categories.findIndex((c) => c.id === id);
  if (idx !== -1) categories.splice(idx, 1);
}

// Drag-and-drop: drop a node onto another to nest it, or on empty space to un-nest.
export async function moveCategoryTo(id: string, parentId?: string, beforeId?: string) {
  if (id === parentId) throw new Error("নিজের ভেতরে সরানো যাবে না");
  let cursor: string | undefined = parentId;
  while (cursor) {
    if (cursor === id) throw new Error("চক্রাকার ট্রি তৈরি করা যাবে না");
    cursor = categories.find((c) => c.id === cursor)?.parentId;
  }
  const cat = categories.find((c) => c.id === id);
  if (!cat) return;
  cat.parentId = parentId;
  const from = categories.indexOf(cat);
  categories.splice(from, 1);
  const to = beforeId ? categories.findIndex((c) => c.id === beforeId) : -1;
  categories.splice(to === -1 ? categories.length : to, 0, cat);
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

export async function getCustomer(id: string): Promise<Customer | undefined> {
  return customers.find((c) => c.id === id);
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

export async function createTenant(name: string, slug: string): Promise<Tenant> {
  if (tenants.some((t) => t.slug === slug)) throw new Error("এই সাবডোমেইন আগে থেকেই ব্যবহৃত");
  const tenant: Tenant = {
    id: `t_${Date.now()}`,
    slug,
    name,
    logoText: name.slice(0, 2).toUpperCase(),
    theme: { brand: "100 116 139", brandFg: "255 255 255", font: "noto-bengali" },
    currency: "BDT",
    locale: "bn",
    features: { reviews: true, wishlist: true, coupons: true, bkash: true, nagad: true, card: true, cod: true },
    plan: "Starter",
    status: "active",
  };
  tenants.push(tenant);
  return tenant;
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

// ---- Inventory
export type InventoryRow = Product & { status: "out" | "low" | "in" };
export async function listInventory(): Promise<InventoryRow[]> {
  return products
    .map((p) => ({ ...p, status: p.stock === 0 ? "out" as const : p.stock <= 5 ? "low" as const : "in" as const }))
    .sort((a, b) => a.stock - b.stock);
}

export async function adjustStock(id: string, qty: number) {
  if (!Number.isInteger(qty) || qty < 0 || qty > 9999) throw new Error("স্টক ০–৯৯৯৯ এর মধ্যে দিন");
  const p = products.find((x) => x.id === id);
  if (!p) throw new Error("পণ্য পাওয়া যায়নি");
  p.stock = qty;
  p.inStock = qty > 0;
}

// ---- Staff
export type StaffInput = { name: string; email: string; phone: string; role: StaffRole };
export async function listStaff(): Promise<Staff[]> {
  return [...staff].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
}

export async function createStaff(input: StaffInput): Promise<Staff> {
  const email = input.email.trim().toLowerCase();
  if (staff.some((s) => s.email === email)) throw new Error("এই ইমেইল আগে থেকেই আছে");
  const member: Staff = {
    id: `s_${Date.now()}`,
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    role: input.role,
    active: true,
    joinedAt: new Date().toISOString(),
  };
  staff.push(member);
  return member;
}

export async function setStaffRole(id: string, role: StaffRole) {
  if (role === "owner" && staff.filter((s) => s.role === "owner" && s.active).length < 2) {
    const target = staff.find((s) => s.id === id);
    if (target?.role !== "owner") throw new Error("অন্তত একজন সক্রিয় মালিক থাকতে হবে");
  }
  const s = staff.find((x) => x.id === id);
  if (s) s.role = role;
}

export async function toggleStaffActive(id: string) {
  const s = staff.find((x) => x.id === id);
  if (!s) return;
  if (s.active && s.role === "owner" && staff.filter((x) => x.role === "owner" && x.active).length === 1) {
    throw new Error("শেষ মালিককে নিষ্ক্রিয় করা যাবে না");
  }
  s.active = !s.active;
}

export async function deleteStaff(id: string) {
  const s = staff.find((x) => x.id === id);
  if (!s) return;
  if (s.role === "owner" && staff.filter((x) => x.role === "owner").length === 1) {
    throw new Error("শেষ মালিককে মুছে ফেলা যাবে না");
  }
  staff.splice(staff.indexOf(s), 1);
}

// ---- Banners / CMS
export type BannerInput = { title: string; subtitle: string; image: string; link: string; position: BannerPosition; active: boolean };
export async function listBanners(): Promise<Banner[]> {
  return [...banners].sort((a, b) => a.position.localeCompare(b.position) || a.order - b.order);
}

export async function createBanner(input: BannerInput): Promise<Banner> {
  const order = banners.filter((b) => b.position === input.position).length + 1;
  const banner: Banner = { ...input, id: `b_${Date.now()}`, order };
  banners.push(banner);
  return banner;
}

export async function updateBanner(id: string, input: BannerInput) {
  const b = banners.find((x) => x.id === id);
  if (!b) throw new Error("ব্যানার পাওয়া যায়নি");
  Object.assign(b, input);
}

export async function toggleBanner(id: string) {
  const b = banners.find((x) => x.id === id);
  if (b) b.active = !b.active;
}

export async function moveBanner(id: string, dir: -1 | 1) {
  const b = banners.find((x) => x.id === id);
  if (!b) return;
  const siblings = banners.filter((x) => x.position === b.position).sort((a, c) => a.order - c.order);
  const idx = siblings.indexOf(b);
  const target = siblings[idx + dir];
  if (!target) return;
  [b.order, target.order] = [target.order, b.order];
}

export async function deleteBanner(id: string) {
  const idx = banners.findIndex((x) => x.id === id);
  if (idx !== -1) banners.splice(idx, 1);
}

export type CmsInput = { slug: string; title: string; body: string; published: boolean };
export async function listCmsPages(): Promise<CmsPage[]> {
  return [...cmsPages].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getCmsPageBySlug(slug: string): Promise<CmsPage | undefined> {
  return cmsPages.find((p) => p.slug === slug && p.published);
}

export async function saveCmsPage(id: string | null, input: CmsInput): Promise<CmsPage> {
  if (cmsPages.some((p) => p.slug === input.slug && p.id !== id)) throw new Error("এই স্লাগ আগে থেকেই আছে");
  if (id) {
    const page = cmsPages.find((p) => p.id === id);
    if (!page) throw new Error("পেজ পাওয়া যায়নি");
    Object.assign(page, input, { updatedAt: new Date().toISOString() });
    return page;
  }
  const page: CmsPage = { ...input, id: `pg_${Date.now()}`, updatedAt: new Date().toISOString() };
  cmsPages.push(page);
  return page;
}

export async function toggleCmsPage(id: string) {
  const p = cmsPages.find((x) => x.id === id);
  if (p) {
    p.published = !p.published;
    p.updatedAt = new Date().toISOString();
  }
}

export async function deleteCmsPage(id: string) {
  const idx = cmsPages.findIndex((x) => x.id === id);
  if (idx !== -1) cmsPages.splice(idx, 1);
}

// ---- Settings (typed sections so the adapter can map to PATCH /settings/* later)
export async function getStoreSettings(): Promise<StoreSettings> {
  return storeSettings;
}

export async function saveStoreInfo(info: StoreSettings["store"]) {
  Object.assign(storeSettings.store, info);
}

export async function saveDomain(domain: StoreSettings["domain"]) {
  Object.assign(storeSettings.domain, domain);
}

export async function saveTheme(theme: StoreSettings["theme"]) {
  Object.assign(storeSettings.theme, theme);
}

export async function saveShipping(shipping: StoreSettings["shipping"]) {
  storeSettings.shipping.freeShippingThreshold = shipping.freeShippingThreshold;
  storeSettings.shipping.zones = shipping.zones;
}

export async function savePayments(payments: StoreSettings["payments"]) {
  Object.assign(storeSettings.payments, payments);
}

// ---- Coupons (delete)
export async function deleteCoupon(code: string) {
  const idx = coupons.findIndex((c) => c.code === code);
  if (idx !== -1) coupons.splice(idx, 1);
}

// ---- Tenant plan
export async function setTenantPlan(id: string, plan: TenantPlan) {
  const t = tenants.find((x) => x.id === id);
  if (t) t.plan = plan;
}
