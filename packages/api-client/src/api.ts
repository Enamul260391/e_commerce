// Public (storefront) data-access layer. Mock today; replace bodies with fetch() to the real API later.
import { categories, coupons, customers, orders, products, tenants } from "./mock-data";
import type { Category, Coupon, Customer, Order, Product, SortKey, Tenant } from "@repo/types";

export type ProductFilters = {
  categorySlug?: string;
  sort?: SortKey;
  inStockOnly?: boolean;
  brand?: string;
  min?: number;
  max?: number;
};

const published = () => products.filter((p) => p.published);

export async function getTenant(slug: string): Promise<Tenant> {
  return tenants.find((t) => t.slug === slug) ?? tenants[0];
}

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  return categories.find((c) => c.slug === slug);
}

export async function getBrands(categorySlug?: string): Promise<string[]> {
  const cat = categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined;
  const list = published().filter((p) => !categorySlug || p.categoryId === cat?.id);
  return [...new Set(list.map((p) => p.brand))].sort();
}

export async function getProducts(f: ProductFilters = {}): Promise<Product[]> {
  let list = published();
  if (f.categorySlug) {
    const cat = categories.find((c) => c.slug === f.categorySlug);
    list = list.filter((p) => p.categoryId === cat?.id);
  }
  if (f.inStockOnly) list = list.filter((p) => p.inStock);
  if (f.brand) list = list.filter((p) => p.brand === f.brand);
  if (f.min !== undefined) list = list.filter((p) => p.price.amount >= f.min!);
  if (f.max !== undefined) list = list.filter((p) => p.price.amount <= f.max!);

  const sorted = [...list];
  switch (f.sort) {
    case "price-asc": sorted.sort((a, b) => a.price.amount - b.price.amount); break;
    case "price-desc": sorted.sort((a, b) => b.price.amount - a.price.amount); break;
    case "newest": sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
    default: sorted.sort((a, b) => b.rating * b.reviewCount - a.rating * a.reviewCount);
  }
  return sorted;
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return published().find((p) => p.slug === slug);
}

// Used for order lines, so unpublished products still resolve.
export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  return published().filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, limit);
}

export async function searchProducts(q: string): Promise<Product[]> {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return published().filter((p) => [p.name, p.brand, p.slug].some((v) => v.toLowerCase().includes(s)));
}

export async function getCoupon(code: string): Promise<Coupon | undefined> {
  return coupons.find((c) => c.active && c.code === code.trim().toUpperCase());
}

// Mock "logged-in" user until auth is connected.
export async function getCurrentCustomer(): Promise<Customer> {
  return customers[0];
}

export async function getOrdersForCustomer(customerId: string): Promise<Order[]> {
  return orders.filter((o) => o.customerId === customerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrder(id: string): Promise<Order | undefined> {
  return orders.find((o) => o.id === id);
}
