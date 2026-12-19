"use client";
import { T } from "@repo/ui";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@repo/types";

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const t = useTranslations();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((dir: -1 | 1) => {
    setActive((i) => (i + dir + banners.length) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (paused || banners.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => go(1), 5000);
    return () => window.clearInterval(id);
  }, [paused, go, banners.length]);

  if (banners.length === 0) return null;
  const banner = banners[active];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("হিরো ব্যানার")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative h-64 overflow-hidden rounded-card bg-brand text-brand-fg md:h-96"
    >
      {banners.map((b, i) => (
        <div key={b.id} aria-hidden={i !== active} className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${i === active ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <Image src={b.image} alt="" fill priority={i === 0} sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative flex h-full flex-col justify-center px-6 md:px-12">
            <h1 className="max-w-xl text-3xl font-bold md:text-5xl"><T k={b.title} /></h1>
            <p className="mt-3 max-w-lg text-sm opacity-90 md:text-base"><T k={b.subtitle} /></p>
            <Link href={b.link} className="mt-6 w-fit rounded-full bg-surface px-6 py-2.5 text-sm font-semibold text-ink hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-fg"><T k="এখন কিনুন" /></Link>
          </div>
        </div>
      ))}
      {banners.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label={t("আগের ব্যানার")} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-fg"><ChevronLeft size={20} /></button>
          <button type="button" onClick={() => go(1)} aria-label={t("পরবর্তী ব্যানার")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-fg"><ChevronRight size={20} /></button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {banners.map((b, i) => (
              <button key={b.id} type="button" onClick={() => setActive(i)} aria-label={`${t("ব্যানার")} ${i + 1}`} aria-current={i === active} className={`h-2 rounded-full transition-all duration-fast ${i === active ? "w-6 bg-surface" : "w-2 bg-surface/60"}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
