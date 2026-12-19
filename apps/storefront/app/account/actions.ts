"use server";
import { revalidatePath } from "next/cache";
import { deleteCustomerAddress, saveCustomerAddress, updateCustomerProfile } from "@repo/api-client";
import type { Address, Customer } from "@repo/types";

export async function saveProfile(input: Pick<Customer, "name" | "email" | "phone">) {
  await updateCustomerProfile(input);
  revalidatePath("/account");
}

export async function saveAddress(address: Address, index?: number) {
  await saveCustomerAddress(address, index);
  revalidatePath("/account");
}

export async function removeAddress(index: number) {
  await deleteCustomerAddress(index);
  revalidatePath("/account");
}
