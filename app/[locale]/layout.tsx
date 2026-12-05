import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cairo, Kalam, Open_Sans } from "next/font/google";
import { dir, getDictionary, isLocale, locales } from "@/lib/i18n";
import { site } from "@/lib/content";
import "../globals.css";

const openSans = Open_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-open-sans", display: "swap" });
const kalam = Kalam({ subsets: ["latin"], weight: ["700"], variable: "--font-kalam", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-cairo", display: "swap" });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: d.meta.title, template: `%s — ${d.meta.title}` },
    description: d.meta.description,
    alternates: { languages: { fr: "/fr", ar: "/ar" } },
  };
}

/** Root layout of the marketplace: own <html lang dir> so Arabic renders right-to-left. */
export default async function MarketRootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={dir(locale)} className={`${openSans.variable} ${kalam.variable} ${cairo.variable} ${locale === "ar" ? "lang-ar" : ""}`}>
      <body className="min-h-screen bg-mist-50">{children}</body>
    </html>
  );
}
