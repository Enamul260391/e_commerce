// Backend-agnostic DTOs. Laravel (JSON or JSON:API) or Rust returns these shapes.
export type Money = { amount: number; currency: "BDT" };

export type Category = { id: string; slug: string; name: string; image: string; parentId?: string };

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
  colors?: string[];
  variants?: Variant[];
  specs: Record<string, string>;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
};

export type TenantPlan = "Starter" | "Pro" | "Business";
export type TenantFeature = "reviews" | "wishlist" | "coupons" | "bkash" | "nagad" | "card" | "cod";
export type Tenant = {
  id: string;
  slug: string;
  name: string;
  logoText: string;
  logo?: string;
  customDomain?: string;
  theme: {
    brand: string;
    brandFg: string;
    font: "noto-bengali" | "inter";
    surface?: string;
    ink?: string;
  };
  currency: "BDT";
  locale: "bn" | "en";
  features: Record<TenantFeature, boolean>;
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
  usageCount?: number;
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

export type Variant = {
  id: string;
  productId: string;
  sku: string;
  options: Record<string, string>;
  price: number;
  stock: number;
};

export type CartLineDTO = { productId: string; variantId?: string; qty: number };
export type Cart = {
  lines: CartLineDTO[];
  couponCode?: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
};

export type Review = {
  id: string;
  productId: string;
  customerId: string;
  customerName: string;
  rating: number;
  body: string;
  createdAt: string;
};

// ---- Admin-only DTOs (mapped 1:1 from the planned REST endpoints)
export type StaffRole = "owner" | "manager" | "staff";
export type Staff = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  active: boolean;
  joinedAt: string;
};

export type BannerPosition = "hero" | "promo" | "category";
export type Banner = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  position: BannerPosition;
  order: number;
  active: boolean;
};

export type CmsPage = {
  id: string;
  slug: string;
  title: string;
  body: string;
  published: boolean;
  updatedAt: string;
};

export type ShippingZone = { id: string; name: string; fee: number; codAvailable: boolean };

export type StoreSettings = {
  store: { name: string; phone: string; email: string; address: string; locale: "bn" | "en" };
  domain: { primary: string; custom: string };
  theme: { brand: string; brandFg: string; font: "noto-bengali" | "inter" };
  shipping: { freeShippingThreshold: number; zones: ShippingZone[] };
  payments: Record<PaymentMethod, boolean>;
};
