import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Noto_Sans_Bengali } from "next/font/google";
import { AuthProvider } from "@/components/cf/auth-provider";
import { SiteFooter, SiteHeader } from "@/components/cf/site-chrome";
import { ThemeProvider } from "@/components/cf/theme-provider";
import { getAppBaseUrl } from "@/lib/env";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-noto-bengali",
  weight: ["400", "500", "600"],
});

const baseUrl = getAppBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Shongket (সংকেত) — Institutional DSE Capital Markets Intelligence",
    template: "%s | Shongket (সংকেত)",
  },
  description:
    "Bangladesh equity research terminal inspired by TradingView, Koyfin, and Bloomberg: structured DSE disclosures, Beneish forensic screening, bonus-adjusted total-return charts, block-trade alerts, and 2026–27 NBR tax tracking.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Shongket (সংকেত)",
    title: "Shongket — Institutional Capital Markets Terminal for Bangladesh",
    description:
      "Structured DSE fundamentals, forensic earnings quality, Bank CAMELS, USD real total returns, and NBR CGT/WHT analytics.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shongket (সংকেত) — DSE Intelligence Terminal",
    description:
      "Forensic fundamentals, bonus-adjusted total returns, and structured disclosures for Dhaka Stock Exchange investors.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0e14" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${jetbrainsMono.variable} ${notoBengali.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col bg-[var(--bg-100)] text-[var(--fg-100)] antialiased">
        <ThemeProvider>
          <AuthProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
