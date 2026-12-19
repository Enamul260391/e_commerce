"use client";
import { useTranslations } from "next-intl";

// Lets any component (server or client) render a literal as a message key.
// Keys are the canonical Bangla strings; the en catalog maps them to English.
// Dynamic strings (e.g. a dialog description built with `${name}`) are not
// real catalog keys, so fall back to the literal instead of letting next-intl
// throw MISSING_MESSAGE.
export function T({ k }: { k: string }) {
  const t = useTranslations();
  return <>{t.has(k) ? t(k) : k}</>;
}
