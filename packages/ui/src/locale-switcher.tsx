"use client";
import { useLocale } from "next-intl";
import { useTransition } from "react";
import { cn } from "./lib/cn";

export function LocaleSwitcher({ onChange, className }: {
  onChange: (locale: "bn" | "en") => Promise<void>;
  className?: string;
}) {
  const locale = useLocale();
  const [pending, start] = useTransition();
  const next = locale === "bn" ? "en" : "bn";
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={locale === "bn" ? "Switch to English" : "বাংলায় যান"}
      onClick={() => start(() => onChange(next))}
      className={cn("rounded-full border border-line px-3 py-1 text-xs font-medium hover:bg-line/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50", className)}
    >
      {locale === "bn" ? "EN" : "বাং"}
    </button>
  );
}
