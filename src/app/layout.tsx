import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileActionBar from "@/components/MobileActionBar";
import { business, cityLine, siteUrl } from "@/data/business";
import { siteMode } from "@/lib/mode";

const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-newsreader",
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${business.name} — Chiropractor in Peoria, AZ`,
    template: `%s — ${business.name}`,
  },
  description:
    `Independent chiropractic practice on W Peoria Ave in Peoria, Arizona. Chiropractic adjustment, care after auto accidents, and massage therapy with ${business.doctor.shortName}. Request an appointment or call ${business.phone.display}.`,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: business.name,
    title: `${business.name} — Chiropractor in Peoria, AZ`,
    description: `Chiropractic care, auto-accident care and massage therapy in Peoria, Arizona. ${cityLine}.`,
    url: siteUrl,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  // Demo builds carry a noindex header as well as a disallow in robots.txt —
  // a robots rule asks a crawler not to fetch, this tells it not to list.
  robots:
    siteMode() === "production"
      ? { index: true, follow: true }
      : { index: false, follow: false, nocache: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${inter.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-3 focus:text-paper-warm"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <MobileActionBar />
      </body>
    </html>
  );
}
