import type { Metadata } from "next";
import FloatingNav from "@/components/navigation/FloatingNav";
import CaseIndex from "@/components/case-studies/CaseIndex";
import FinalCta from "@/components/cta/FinalCta";
import SiteFooter from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Case Studies — ADTS Technologies",
  description: "The goal behind each project and what ADTS Technologies delivered — websites, apps and software for schools, NGOs and businesses.",
};

export default function CaseStudiesPage() {
  return (
    <>
      <FloatingNav />
      <CaseIndex />
      <FinalCta />
      <SiteFooter />
    </>
  );
}
