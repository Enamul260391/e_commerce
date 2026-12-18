import Link from "next/link";
import { NewsletterForm } from "./newsletter-form";

const links = [
  ["/pages/about", "আমাদের সম্পর্কে"],
  ["/pages/contact", "যোগাযোগ"],
  ["/pages/faq", "সাধারণ প্রশ্ন"],
  ["/pages/return-policy", "রিটার্ন ও রিফান্ড"],
  ["/pages/privacy", "প্রাইভেসি"],
  ["/pages/terms", "শর্তাবলী"],
] as const;

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-line/20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="font-semibold">নিউজলেটার</p>
          <p className="mt-1 text-sm text-muted">নতুন কালেকশন ও অফার জানতে সাবস্ক্রাইব করুন</p>
          <NewsletterForm />
        </div>
        <nav aria-label="ফুটার লিংক" className="grid grid-cols-2 gap-2 text-sm md:col-span-2">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="text-muted hover:text-ink">{label}</Link>
          ))}
        </nav>
      </div>
      <p className="pb-6 text-center text-xs text-muted">© {new Date().getFullYear()} · সব মূল্য ৳ BDT</p>
    </footer>
  );
}
