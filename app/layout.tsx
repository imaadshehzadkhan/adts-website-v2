import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ADTS Technologies — Digital Solutions Built in Kashmir",
  description:
    "ADTS Technologies helps businesses, schools, and startups digitally transform through custom software, web development, mobile apps, AI solutions, and digital branding. Based in Kashmir, serving clients worldwide.",
  keywords:
    "software development, web development, mobile app, AI solutions, digital branding, Kashmir, India, ADTS Technologies",
  openGraph: {
    title: "ADTS Technologies — Digital Solutions Built in Kashmir",
    description:
      "We build digital solutions that help businesses and educational institutions grow. Custom software, mobile apps, AI, and digital branding.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "ADTS Technologies",
    description:
      "Premium digital solutions for businesses and schools. Built in Kashmir, serving clients worldwide.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:ital,opsz,wght@0,14..32,300;0,14..32,400;0,14..32,500;0,14..32,600;1,14..32,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
