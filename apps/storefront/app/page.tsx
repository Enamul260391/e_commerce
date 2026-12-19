import { T } from "@repo/ui";
import Link from "next/link";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getBanners, getCategories, getProducts } from "@repo/api-client";
import { ProductCard } from "@/components/product-card";
import { HeroCarousel } from "@/components/hero-carousel";
import { NewsletterForm } from "@/components/newsletter-form";

const testimonials = [
  { name: "রফিকুল ইসলাম", text: "ডেলিভারি দ্রুত ছিল এবং পণ্যের মান ভালো।" },
  { name: "শারমিন সুলতানা", text: "সাইজ গাইড স্পষ্ট, অর্ডার করাও সহজ।" },
  { name: "আবির হোসেন", text: "ক্যাশ অন ডেলিভারির সুবিধাটা খুব কাজে আসে।" },
];

export default async function HomePage() {
  const [categories, popular, newest, banners, t] = await Promise.all([
    getCategories(),
    getProducts({ sort: "popular" }),
    getProducts({ sort: "newest" }),
    getBanners("hero"),
    getTranslations(),
  ]);

  return (
    <div className="space-y-14">
      <HeroCarousel banners={banners} />

      <section aria-labelledby="cat-heading">
        <h2 id="cat-heading" className="mb-4 text-xl font-semibold">{t("ক্যাটেগরি")}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="group relative aspect-[4/3] overflow-hidden rounded-card">
              <Image src={c.image} alt="" fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition duration-base group-hover:scale-105 motion-reduce:transform-none" />
              <span className="absolute inset-0 grid place-items-center bg-black/35 p-2 text-center font-semibold text-white"><T k={c.name} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="pop-heading">
        <div className="mb-4 flex items-end justify-between">
          <h2 id="pop-heading" className="text-xl font-semibold">{t("জনপ্রিয় পণ্য")}</h2>
          <Link href="/category/electronics" className="text-sm text-brand hover:underline">{t("সব")} {t("দেখুন")}</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {popular.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section aria-labelledby="new-heading">
        <h2 id="new-heading" className="mb-4 text-xl font-semibold">{t("নতুন আগমন")}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {newest.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section aria-labelledby="review-heading">
        <h2 id="review-heading" className="mb-4 text-xl font-semibold">{t("গ্রাহকের মতামত")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((tst) => (
            <figure key={tst.name} className="rounded-card border border-line p-5">
              <blockquote className="text-sm">“{tst.text}”</blockquote>
              <figcaption className="mt-3 text-xs text-muted">— {tst.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section aria-labelledby="newsletter-heading" className="rounded-card bg-line/30 p-6 md:p-10">
        <h2 id="newsletter-heading" className="text-xl font-semibold">{t("নিউজলেটার")}</h2>
        <p className="mt-1 text-sm text-muted"><T k="অফার ও নতুন পণ্যের খবর আগে পান।" /></p>
        <NewsletterForm />
      </section>
    </div>
  );
}
