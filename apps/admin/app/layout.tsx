import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Noto_Sans_Bengali, Inter } from "next/font/google";
import "@repo/config/design-tokens.css";
import "./globals.css";
import { AppProviders } from "@/components/app-providers";
import { LocaleSwitcher } from "@repo/ui";
import { setLocale } from "./actions";

const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bengali", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-latin", display: "swap" });

export const metadata: Metadata = { title: "অ্যাডমিন প্যানেল", robots: { index: false, follow: false } };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);
  return (
    <html lang={locale} className={`${bengali.variable} ${inter.variable}`}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders>
            <div className="flex justify-end p-2 print:hidden"><LocaleSwitcher onChange={setLocale} /></div>
            {children}
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
