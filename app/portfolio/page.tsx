import type { Metadata } from "next";
import FloatingNav from "@/components/navigation/FloatingNav";
import PortfolioGrid from "@/components/work/PortfolioGrid";
import SiteFooter from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Our Work — ADTS Technologies",
  description:
    "Websites, mobile apps and software built by ADTS Technologies for schools, businesses, organizations and communities.",
};

export default function PortfolioPage() {
  return (
    <>
      <FloatingNav />
      <PortfolioGrid />
      <SiteFooter />
    </>
  );
}
