import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { NewsletterForm } from "./newsletter-form";

const links = [
  ["/pages/about", "আমাদের সম্পর্কে"],
  ["/pages/contact", "যোগাযোগ"],
  ["/pages/faq", "সাধারণ প্রশ্নোত্তর"],
  ["/pages/return-policy", "রিটার্ন নীতিমালা"],
  ["/pages/privacy", "গোপনীয়তা নীতি"],
  ["/pages/terms", "ব্যবহারের শর্তাবলী"],
  ["/track", "অর্ডার ট্র্যাকিং"],
] as const;

export async function Footer() {
  const t = await getTranslations();
  return (
    <footer className="mt-16 border-t border-line bg-line/20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="font-semibold">{t("নিউজলেটার")}</p>
          <p className="mt-1 text-sm text-muted">{t("অফার ও নতুন পণ্যের খবর আগে পান।")}</p>
          <NewsletterForm />
        </div>
        <nav aria-label={t("ফুটার লিংক")} className="grid grid-cols-2 gap-2 text-sm md:col-span-2">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="text-muted hover:text-ink hover:underline">{t(label)}</Link>
          ))}
        </nav>
      </div>
      <p className="pb-6 text-center text-xs text-muted">© {new Date().getFullYear()} · {t("সব মূল্য ৳ BDT")}</p>
    </footer>
  );
}
