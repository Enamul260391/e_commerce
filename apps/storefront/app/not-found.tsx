import { T } from "@repo/ui";
import Link from "next/link";
import { EmptyState } from "@repo/ui";

export default function NotFound() {
  return (
    <EmptyState
      title="পাতাটি পাওয়া যায়নি"
      description="লিংকটি ভুল হতে পারে বা পণ্যটি আর নেই।"
      action={<Link href="/" className="font-semibold text-brand"><T k="হোমে ফিরুন" /></Link>}
    />
  );
}
