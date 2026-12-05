import type { Metadata, Viewport } from "next";
import { Kalam, Open_Sans, Reem_Kufi } from "next/font/google";
import { site } from "@/lib/content";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Cursor } from "@/components/motion/Cursor";
import "../globals.css";

// Brand typography, matched to the official logo:
// - "Takween" is set in Segoe UI Bold → Open Sans (same designer, near-identical humanist forms) is its web counterpart.
// - "Design" is set in Segoe Script Bold → Kalam is the closest open-licence handwritten script, used as an accent.
const openSans = Open_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-open-sans", display: "swap" });
const kalam = Kalam({ subsets: ["latin"], weight: ["700"], variable: "--font-kalam", display: "swap" });
const reemKufi = Reem_Kufi({ subsets: ["arabic"], weight: ["600"], variable: "--font-reem-kufi", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Creative Design Studio`, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: `${site.name} — Creative Design Studio`,
    description: site.description,
    locale: site.locale,
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#13adb6",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}/brand/logo.svg`,
  description: site.description,
  ...(site.contact.email && { email: site.contact.email }),
  ...(site.contact.phoneHref && { telephone: site.contact.phoneHref }),
  ...(site.socials.length > 0 && { sameAs: site.socials.map((s) => s.href) }),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${openSans.variable} ${kalam.variable} ${reemKufi.variable}`}>
      <body>
        {/* Intro curtain — pure CSS so it never blocks the page if JS is slow */}
        <div className="intro-curtain" aria-hidden>
          <div className="intro-inner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-light.svg" alt="" width={260} height={35} className="intro-logo" />
            <span className="intro-bar" />
          </div>
        </div>
        <SmoothScroll />
        <Cursor />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
