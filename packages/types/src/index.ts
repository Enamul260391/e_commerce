// Backend-agnostic DTOs. Laravel (JSON or JSON:API) or Rust returns these shapes.
export type Money = { amount: number; currency: "BDT" };

export type Category = { id: string; slug: string; name: string; image: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  categoryId: string;
  price: Money;
  compareAtPrice?: Money;
  images: string[];
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stock: number;
  published: boolean;
  description: string;
  sizes?: string[];
  specs: Record<string, string>;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
};

export type TenantPlan = "Starter" | "Pro" | "Business";
export type Tenant = {
  id: string;
  slug: string;
  name: string;
  logoText: string;
  theme: { brand: string; brandFg: string };
  plan: TenantPlan;
  status: "active" | "suspended";
};

export type CouponType = "percent" | "flat" | "free_shipping";

export type Coupon = {
  code: string;
  type: CouponType;
  value: number;
  minSubtotal: number;
  label: string;
  active: boolean;
};

export type Address = { name: string; phone: string; line: string; area: string; city: string };
export type Customer = { id: string; name: string; email: string; phone: string; addresses: Address[] };
export type OrderStatus = "pending" | "confirmed" | "packed" | "shipped" | "delivered" | "cancelled";
export type PaymentMethod = "cod" | "bkash" | "nagad" | "card";
export type OrderLine = { productId: string; qty: number; unitPrice: number };
export type Order = {
  id: string;
  customerId: string;
  status: OrderStatus;
  lines: OrderLine[];
  shipping: number;
  discount: number;
  paymentMethod: PaymentMethod;
  address: Address;
  createdAt: string;
};
export type SortKey = "popular" | "newest" | "price-asc" | "price-desc";
