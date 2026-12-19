import { T } from "@repo/ui";
import { CartView } from "@/components/cart-view";

export default function CartPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold"><T k="কার্ট" /></h1>
      <CartView />
    </div>
  );
}
