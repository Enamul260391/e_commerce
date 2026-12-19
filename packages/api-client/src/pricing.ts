import type { Coupon } from "@repo/types";

export const FREE_SHIPPING_THRESHOLD = 1500;
export const SHIPPING_FEE = 60;
export const EXPRESS_FEE = 150;

export function applyCoupon(coupon: Coupon | null | undefined, subtotal: number) {
  if (!coupon || subtotal < coupon.minSubtotal) return { discount: 0, freeShipping: false };
  if (coupon.type === "percent") return { discount: Math.min(subtotal, Math.round((subtotal * coupon.value) / 100)), freeShipping: false };
  if (coupon.type === "flat") return { discount: Math.min(coupon.value, subtotal), freeShipping: false };
  return { discount: 0, freeShipping: true };
}

export function calcTotals(subtotal: number, opts: { coupon?: Coupon | null; express?: boolean } = {}) {
  const { discount, freeShipping } = applyCoupon(opts.coupon, subtotal);
  // Express is a paid upgrade: a free-shipping coupon covers standard delivery
  // only, otherwise the summary would show ৳0 for a 1-day delivery advertised
  // as ৳150 in the delivery step.
  const shipping = opts.express
    ? EXPRESS_FEE
    : freeShipping || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

export function orderTotal(o: { lines: { unitPrice: number; qty: number }[]; shipping: number; discount: number }) {
  const subtotal = o.lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  return subtotal + o.shipping - o.discount;
}
