import ScrollToTop from "@/components/ScrollToTop";
import SiteChrome from "@/components/SiteChrome";
import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-display", display: "swap" });
// aesthetic italic serif for accent words, and a light grotesk for the glass captions
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const caption = Space_Grotesk({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-caption", display: "swap" });

export const metadata: Metadata = {
  // absolute URLs for social previews; set NEXT_PUBLIC_SITE_URL if the domain differs
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://adtstechnologies.com"),
  title: "ADTS Technologies — Websites, Apps & Software, Built in Kashmir",
  description:
    "ADTS Technologies builds websites, mobile apps and custom software for startups, schools and businesses — including school management with RFID card attendance. Based in Kashmir, serving clients worldwide.",
  keywords:
    "website development, mobile app development, custom software, school management software, RFID attendance, e-commerce, Kashmir, India, ADTS Technologies",
  openGraph: {
    title: "ADTS Technologies — Websites, Apps & Software",
    description:
      "Websites, mobile apps and custom software for startups, schools and businesses. Built in Kashmir.",
    type: "website",
    locale: "en_US",
    images: ["/videos/mainvideoweb-poster.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "ADTS Technologies",
    description: "Websites. Apps. Software. Digital Experiences. Built in Kashmir.",
    images: ["/videos/mainvideoweb-poster.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${manrope.variable} ${serif.variable} ${caption.variable}`}>
      <body className="antialiased">
        {children}
        <ScrollToTop />
        <SiteChrome />
      </body>
    </html>
  );
}
