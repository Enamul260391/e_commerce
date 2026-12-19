import { T } from "@repo/ui";
import { CheckoutFlow } from "@/components/checkout-flow";

export default function CheckoutPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold"><T k="চেকআউট" /></h1>
      <CheckoutFlow />
    </div>
  );
}
