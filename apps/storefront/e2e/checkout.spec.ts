import { test, expect } from "@playwright/test";

test("guest can buy one product through checkout", async ({ page }) => {
  await page.goto("/products/cotton-panjabi");
  await page.getByRole("button", { name: "কার্টে যোগ করুন" }).click();

  await page.goto("/checkout");
  await page.getByLabel("পুরো নাম").fill("টেস্ট ইউজার");
  await page.getByLabel("মোবাইল নম্বর").fill("01712345678");
  await page.getByLabel("বাড়ি / রাস্তা").fill("বাড়ি ১, রোড ২");
  await page.getByLabel("এলাকা").fill("মিরপুর");
  await page.getByRole("button", { name: "পরবর্তী" }).click();
  await page.getByRole("button", { name: "পরবর্তী" }).click();
  await page.getByRole("button", { name: "পরবর্তী" }).click();
  await page.getByRole("button", { name: /অর্ডার নিশ্চিত করুন/ }).click();

  await expect(page).toHaveURL(/\/checkout\/success\?order=ORD-/);
  await expect(page.getByRole("heading", { name: "অর্ডার সফল হয়েছে!" })).toBeVisible();
});
