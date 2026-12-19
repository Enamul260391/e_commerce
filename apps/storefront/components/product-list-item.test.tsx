import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Product } from "@repo/types";
import { ProductListItem } from "./product-list-item";

const product: Product = {
  id: "p1", slug: "test", name: "টেস্ট পণ্য", brand: "Desh", categoryId: "c1",
  price: { amount: 1500, currency: "BDT" }, images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30"],
  rating: 4.5, reviewCount: 10, inStock: true, stock: 5, published: true,
  description: "test", specs: {}, createdAt: "2026-12-01T00:00:00Z",
};

describe("ProductListItem", () => {
  it("shows formatted BDT price and a details link", () => {
    render(<ProductListItem product={product} />);
    expect(screen.getByText("৳1,500")).toBeTruthy();
    expect(screen.getByRole("link", { name: "বিবরণ" }).getAttribute("href")).toBe("/products/test");
  });
});
