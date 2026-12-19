"use server";
import { revalidatePath } from "next/cache";
import { createOrder, getCurrentCustomer } from "@repo/api-client";
import type { Address, OrderLine, PaymentMethod } from "@repo/types";

export async function placeDemoOrder(input: {
  lines: OrderLine[];
  shipping: number;
  discount: number;
  paymentMethod: PaymentMethod;
  address: Address;
}) {
  const customer = await getCurrentCustomer();
  const order = await createOrder({ customerId: customer.id, ...input });
  revalidatePath("/account");
  revalidatePath("/super");
  return order.id;
}
