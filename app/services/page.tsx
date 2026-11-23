import type { Metadata } from "next";
import FloatingNav from "@/components/navigation/FloatingNav";
import ServicesHero from "@/components/services/ServicesHero";
import ServicesExplorer from "@/components/services/ServicesExplorer";
import Industries from "@/components/industries/Industries";
import SchoolSolutions from "@/components/schools/SchoolSolutions";
import Faq from "@/components/faq/Faq";
import FinalCta from "@/components/cta/FinalCta";
import SiteFooter from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Services — ADTS Technologies",
  description: "Websites, custom software, mobile apps and social media management for schools, businesses and NGOs.",
};

export default function ServicesPage() {
  return (
    <>
      <FloatingNav />
      <main>
        <ServicesHero />
        <ServicesExplorer />
        <SchoolSolutions />
        <Industries />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
