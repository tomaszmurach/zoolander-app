import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteBottomNav, SiteHeader } from "@/components/site-navigation";
import { StoreHydrator } from "@/components/store-hydrator";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ZOOLANDER 2.0 — Sklep zoologiczny i Zwierzakomat",
    template: "%s · ZOOLANDER 2.0",
  },
  description:
    "Zoolander 2.0 — sklep zoologiczny online i Zwierzakomat: bezpieczny odbiór zwierząt 24/7 w skrytkach z kontrolą klimatu.",
  applicationName: "ZOOLANDER 2.0",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pl" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="flex min-h-dvh flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <SiteBottomNav />
        <StoreHydrator />
      </body>
    </html>
  );
}
