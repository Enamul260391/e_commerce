"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createCoupon, createProduct, createTenant, deleteProducts, moveCategory, setOrderStatus,
  setProductPublished, toggleCoupon, toggleTenantStatus, updateProduct,
  type ProductInput,
} from "@repo/api-client";
import type { CouponType, OrderStatus } from "@repo/types";
import { COOKIE, requireRole } from "@/lib/session";
import { ROLES, type Role } from "@/lib/permissions";

const WRITE: Role[] = ["owner", "manager"];
const ORDERS: Role[] = ["owner", "manager", "staff"];

// Demo login: stores the chosen role in an httpOnly cookie. Replace with real auth.
export async function login(role: Role) {
  if (!ROLES.includes(role)) throw new Error("অবৈধ রোল");
  (await cookies()).set(COOKIE, role, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/login");
}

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

export async function addTenant(name: string, slug: string) {
  await requireRole(["super"]);
  await createTenant(name, slug);
  revalidatePath("/super");
}

export async function flipTenant(id: string) {
  await requireRole(["super"]);
  await toggleTenantStatus(id);
  revalidatePath("/super");
}
