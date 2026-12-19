import type { OrderStatus } from "@repo/types";

export const formatBDT = (amount: number) => "৳" + new Intl.NumberFormat("en-IN").format(amount);

// dd MMM yyyy, Dhaka time
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }).format(new Date(iso));

export const statusLabel: Record<OrderStatus, string> = {
  pending: "অপেক্ষমাণ",
  confirmed: "নিশ্চিত",
  packed: "প্যাক হয়েছে",
  shipped: "পথে আছে",
  delivered: "পৌঁছেছে",
  cancelled: "বাতিল হয়েছে",
};
