import { T } from "@repo/ui";
import { WishlistView } from "@/components/wishlist-view";

export default function WishlistPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold"><T k="আমার উইশলিস্ট" /></h1>
      <WishlistView />
    </div>
  );
}
