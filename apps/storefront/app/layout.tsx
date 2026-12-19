import { T } from "@repo/ui";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Noto_Sans_Bengali, Inter } from "next/font/google";
import "@repo/config/design-tokens.css";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AppProviders } from "@/components/app-providers";
import { currentTenant } from "@/lib/tenant-context";

const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bengali", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-latin", display: "swap" });

export const metadata: Metadata = { title: "স্টোর", description: "আপনার বিশ্বস্ত অনলাইন শপ" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [tenant, locale, messages] = await Promise.all([currentTenant(), getLocale(), getMessages()]);
  // Tenant theme only overrides design tokens (CSS variables) on :root.
  const theme = {
    "--color-brand": tenant.theme.brand,
    "--color-brand-fg": tenant.theme.brandFg,
    ...(tenant.theme.surface ? { "--color-surface": tenant.theme.surface } : {}),
    ...(tenant.theme.ink ? { "--color-ink": tenant.theme.ink } : {}),
    "--font-body": tenant.theme.font === "inter" ? "var(--font-latin)" : "var(--font-bengali)",
  } as CSSProperties;

  return (
    <html lang={locale} className={`${bengali.variable} ${inter.variable}`} style={theme}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders tenant={tenant}>
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2"><T k="মূল কনটেন্টে যান" /></a>
            <Header />
            <main id="main" className="mx-auto max-w-7xl px-4 py-8 pb-28 md:pb-8">{children}</main>
            <Footer />
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
