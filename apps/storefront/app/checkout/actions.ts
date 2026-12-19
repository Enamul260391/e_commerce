"use server";
import { revalidatePath } from "next/cache";
import { createOrder } from "@repo/api-client";
import type { Address, OrderLine, PaymentMethod } from "@repo/types";

export async function placeDemoOrder(input: {
  lines: OrderLine[];
  shipping: number;
  discount: number;
  paymentMethod: PaymentMethod;
  address: Address;
}) {
  const order = await createOrder({ customerId: "cu1", ...input });
  revalidatePath("/account");
  revalidatePath("/super");
  return order.id;
}
