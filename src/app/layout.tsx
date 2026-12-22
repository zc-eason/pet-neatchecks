import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_TAGLINE} | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Free instant cat & dog ingredient checker. Paste any skincare, household cleaner, candle, essential oil, or snack label to spot Minoxidil, Xylitol (Birch Sugar), Permethrin, Quats, Phenols, and toxic oils locally in your browser.",
  keywords: [
    "cat safe ingredient checker",
    "dog safe ingredient checker",
    "pet safe cleaner checker",
    "is minoxidil toxic to cats",
    "xylitol birch sugar dog checker",
    "essential oils toxic to cats checker",
    "is my skincare safe for cats",
    "quats benzalkonium chloride cats",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_TAGLINE} | ${SITE_NAME}`,
    description:
      "Instant browser-based cat & dog safety scanner for skincare, cleaners, candles, essential oils, and snacks. Detects Minoxidil, Birch Sugar/Xylitol, Permethrin, Quats, and toxic oils cleanly.",
  },
  robots: {
    index: true,
    follow: true,
  },
  // Proves to Pinterest that we own this site.
  other: { "p:domain_verify": "c0942d758e3a31df17f49300a3938836" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col font-sans text-ink-900">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
