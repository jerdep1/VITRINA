import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { BRAND_CONFIG } from "@/config/brand";
import { CookieBanner } from "@/components/CookieBanner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const ogTitle = `${BRAND_CONFIG.name} — ${BRAND_CONFIG.tagline}`;
const ogDescription = `${BRAND_CONFIG.tagline}. ${BRAND_CONFIG.subtitle}`;

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_CONFIG.siteUrl),
  title: ogTitle,
  description: ogDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_VE",
    url: BRAND_CONFIG.siteUrl,
    siteName: BRAND_CONFIG.name,
    title: ogTitle,
    description: ogDescription,
    images: [
      {
        url: "/logo-vitrina.jpg",
        width: 1024,
        height: 1024,
        alt: `${BRAND_CONFIG.name} — Catálogos digitales para Venezuela`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: ogTitle,
    description: ogDescription,
    images: ["/logo-vitrina.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-slate-900 font-sans">
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
