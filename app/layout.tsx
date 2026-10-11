import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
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
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
