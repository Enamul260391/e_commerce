"use server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  adjustStock, createBanner, createCategory, createCoupon, createProduct, createStaff, createTenant,
  deleteBanner, deleteCmsPage, deleteCoupon, deleteProducts, deleteStaff, deleteCategory,
  moveBanner, moveCategory, moveCategoryTo,
  saveCmsPage, saveDomain, savePayments, saveShipping, saveStoreInfo, saveTheme, setOrderStatus,
  setProductPublished, setStaffRole, setTenantPlan, toggleBanner, toggleCmsPage, toggleCoupon,
  toggleStaffActive, toggleTenantStatus, updateBanner, updateProduct,
  type BannerInput, type CategoryInput, type CmsInput, type ProductInput, type StaffInput,
} from "@repo/api-client";
import type { CouponType, OrderStatus, StaffRole, StoreSettings, TenantPlan } from "@repo/types";
import { COOKIE, requireRole } from "@/lib/session";
import { DEMO_ACCOUNTS } from "@/lib/credentials";
import { type Role } from "@/lib/permissions";

const WRITE: Role[] = ["owner", "manager"];
const ORDERS: Role[] = ["owner", "manager", "staff"];
const OWNER: Role[] = ["owner"];
const SUPER: Role[] = ["super"];

// Demo login: verifies a password server-side, then stores only the resolved
// role in an httpOnly cookie. Real auth replaces the credential lookup.
export async function login(email: string, password: string) {
  const account = DEMO_ACCOUNTS[email.trim().toLowerCase()];
  if (!account || account.password !== password) throw new Error("ইমেইল বা পাসওয়ার্ড সঠিক নয়");
  (await cookies()).set(COOKIE, account.role, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/login");
}

export async function setLocale(locale: "bn" | "en") {
  (await cookies()).set("NEXT_LOCALE", locale, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
}

// Demo image upload: writes to /public/uploads. A real adapter would
// request a presigned URL and store the resulting object key instead.
export async function uploadProductImages(files: File[]): Promise<string[]> {
  await requireRole(WRITE);
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const urls: string[] = [];
  for (const file of files.slice(0, 6)) {
    if (!file.type.startsWith("image/")) throw new Error("শুধু ইমেজ ফাইল অনুমোদিত");
    if (file.size > 5 * 1024 * 1024) throw new Error("প্রতি ইমেজ ৫ MB-এর কম হতে হবে");
    const ext = file.type.split("/")[1].replace("jpeg", "jpg");
    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    urls.push(`/uploads/${name}`);
  }
  return urls;
}

// ---- Products
export async function saveProduct(id: string | null, input: ProductInput) {
  await requireRole(WRITE);
  if (id) await updateProduct(id, input);
  else await createProduct(input);
  revalidatePath("/products");
  revalidatePath("/inventory");
}

export async function togglePublish(id: string, published: boolean) {
  await requireRole(WRITE);
  await setProductPublished(id, published);
  revalidatePath("/products");
}

export async function removeProducts(ids: string[]) {
  await requireRole(WRITE);
  await deleteProducts(ids);
  revalidatePath("/products");
}

// ---- Orders
export async function updateOrderStatus(id: string, status: OrderStatus) {
  await requireRole(ORDERS);
  await setOrderStatus(id, status);
  revalidatePath(`/orders/${id}`);
  revalidatePath("/orders");
}

export async function reorderCategory(id: string, dir: -1 | 1) {
  await requireRole(WRITE);
  await moveCategory(id, dir);
  revalidatePath("/categories");
}

export async function createCategoryAction(input: CategoryInput) {
  await requireRole(WRITE);
  await createCategory(input);
  revalidatePath("/categories");
}

export async function deleteCategoryAction(id: string) {
  await requireRole(WRITE);
  await deleteCategory(id);
  revalidatePath("/categories");
}

export async function moveCategoryToAction(id: string, parentId?: string, beforeId?: string) {
  await requireRole(WRITE);
  await moveCategoryTo(id, parentId, beforeId);
  revalidatePath("/categories");
}

// ---- Coupons
export async function addCoupon(input: { code: string; type: CouponType; value: number; minSubtotal: number; label: string }) {
  await requireRole(WRITE);
  await createCoupon(input);
  revalidatePath("/coupons");
}

export async function flipCoupon(code: string) {
  await requireRole(WRITE);
  await toggleCoupon(code);
  revalidatePath("/coupons");
}

export async function removeCoupon(code: string) {
  await requireRole(WRITE);
  await deleteCoupon(code);
  revalidatePath("/coupons");
}

// ---- Inventory
export async function adjustStockAction(id: string, qty: number) {
  await requireRole(WRITE);
  await adjustStock(id, qty);
  revalidatePath("/inventory");
  revalidatePath("/products");
}

// ---- Staff & roles
export async function inviteStaff(input: StaffInput) {
  await requireRole(OWNER);
  await createStaff(input);
  revalidatePath("/staff");
}

export async function changeStaffRole(id: string, role: StaffRole) {
  await requireRole(OWNER);
  await setStaffRole(id, role);
  revalidatePath("/staff");
}

export async function flipStaff(id: string) {
  await requireRole(OWNER);
  await toggleStaffActive(id);
  revalidatePath("/staff");
}

export async function removeStaff(id: string) {
  await requireRole(OWNER);
  await deleteStaff(id);
  revalidatePath("/staff");
}

// ---- Banners / CMS
export async function saveBannerAction(id: string | null, input: BannerInput) {
  await requireRole(WRITE);
  if (id) await updateBanner(id, input);
  else await createBanner(input);
  revalidatePath("/banners");
}

export async function flipBannerAction(id: string) {
  await requireRole(WRITE);
  await toggleBanner(id);
  revalidatePath("/banners");
}

export async function moveBannerAction(id: string, dir: -1 | 1) {
  await requireRole(WRITE);
  await moveBanner(id, dir);
  revalidatePath("/banners");
}

export async function removeBannerAction(id: string) {
  await requireRole(WRITE);
  await deleteBanner(id);
  revalidatePath("/banners");
}

export async function savePageAction(id: string | null, input: CmsInput) {
  await requireRole(WRITE);
  await saveCmsPage(id, input);
  revalidatePath("/banners");
  revalidatePath(`/pages/${input.slug}`);
}

export async function flipPageAction(id: string) {
  await requireRole(WRITE);
  await toggleCmsPage(id);
  revalidatePath("/banners");
}

export async function removePageAction(id: string) {
  await requireRole(WRITE);
  await deleteCmsPage(id);
  revalidatePath("/banners");
}

// ---- Settings
export async function updateStoreInfo(input: StoreSettings["store"]) {
  await requireRole(OWNER);
  await saveStoreInfo(input);
  revalidatePath("/settings");
}

export async function updateDomain(input: StoreSettings["domain"]) {
  await requireRole(OWNER);
  await saveDomain(input);
  revalidatePath("/settings");
}

export async function updateTheme(input: StoreSettings["theme"]) {
  await requireRole(OWNER);
  await saveTheme(input);
  revalidatePath("/settings");
}

export async function updateShipping(input: StoreSettings["shipping"]) {
  await requireRole(OWNER);
  await saveShipping(input);
  revalidatePath("/settings");
}

export async function updatePayments(input: StoreSettings["payments"]) {
  await requireRole(OWNER);
  await savePayments(input);
  revalidatePath("/settings");
}

// ---- Super admin / tenants
export async function addTenant(name: string, slug: string, plan: TenantPlan = "Starter") {
  await requireRole(SUPER);
  const tenant = await createTenant(name, slug);
  if (plan !== "Starter") await setTenantPlan(tenant.id, plan);
  revalidatePath("/super");
}

export async function flipTenant(id: string) {
  await requireRole(SUPER);
  await toggleTenantStatus(id);
  revalidatePath("/super");
}

export async function changeTenantPlan(id: string, plan: TenantPlan) {
  await requireRole(SUPER);
  await setTenantPlan(id, plan);
  revalidatePath("/super");
}
