import type { Metadata } from "next";
import FloatingNav from "@/components/navigation/FloatingNav";
import About from "@/components/about/About";
import FinalCta from "@/components/cta/FinalCta";
import SiteFooter from "@/components/footer/SiteFooter";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us — ADTS Technologies | Government-recognised startup in Kashmir",
  description:
    "ADTS Technologies is a government recognised startup based in Kashmir — engineers and creators building websites, mobile apps, software and ERP for schools and businesses, and the makers of ADTENZ and the Kashmiri Marsiya App.",
  keywords: ["ADTS Technologies", "Kashmir software company", "school management software Kashmir", "ADTENZ", "RFID attendance", "website development Kashmir", "app development Kashmir", "Kashmiri Marsiya App"],
  openGraph: { title: "About ADTS Technologies", description: "Driving digital transformation through innovation & scalable tech — from Kashmir.", images: ["/videos/about-film-poster.jpg"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ADTS Technologies",
  description: "Government recognised startup in Kashmir building websites, mobile apps, software and ERP systems.",
  email: CONTACT.email,
  telephone: CONTACT.whatsapp ? `+${CONTACT.whatsapp}` : undefined,
  address: { "@type": "PostalAddress", addressRegion: "Jammu and Kashmir", addressCountry: "IN" },
  makesOffer: ["Software Development", "Web Development", "App Development"].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  owns: ["ADTENZ", "Kashmiri Marsiya App"].map((name) => ({ "@type": "SoftwareApplication", name })),
};

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <FloatingNav />
      <About />
      <FinalCta />
      <SiteFooter />
    </>
  );
}
