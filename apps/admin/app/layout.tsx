import type { Metadata } from "next";
import { Noto_Sans_Bengali, Inter } from "next/font/google";
import { ToastProvider } from "@repo/ui";
import "./globals.css";

const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-body", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-latin", display: "swap" });

export const metadata: Metadata = { title: "অ্যাডমিন প্যানেল", robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${bengali.variable} ${inter.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
