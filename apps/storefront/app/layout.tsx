import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Noto_Sans_Bengali, Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { currentTenant } from "@/lib/tenant-context";

const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-body", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-latin", display: "swap" });

export const metadata: Metadata = { title: "স্টোর", description: "আপনার বিশ্বস্ত অনলাইন শপ" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tenant = await currentTenant();
  // Tenant theme only overrides design tokens (CSS variables).
  const theme = {
    "--color-brand": tenant.theme.brand,
    "--color-brand-fg": tenant.theme.brandFg,
  } as CSSProperties;

  return (
    <html lang="bn" className={`${bengali.variable} ${inter.variable}`} style={theme}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2">
          মূল কনটেন্টে যান
        </a>
        <Header />
        <main id="main" className="mx-auto max-w-7xl px-4 py-8 pb-28 md:pb-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
