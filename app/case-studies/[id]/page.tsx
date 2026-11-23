import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FloatingNav from "@/components/navigation/FloatingNav";
import CaseDetail from "@/components/case-studies/CaseDetail";
import SiteFooter from "@/components/footer/SiteFooter";
import { CASE_STUDIES, caseStudy } from "@/lib/caseStudies";

// static export: only the known case studies exist
export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = caseStudy(id);
  if (!c) return {};
  return {
    title: `${c.project.name} — Case Study — ADTS Technologies`,
    description: c.goal,
    openGraph: { images: [c.project.img ?? "/videos/mainvideoweb-poster.jpg"] },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!caseStudy(id)) notFound();
  return (
    <>
      <FloatingNav />
      <CaseDetail id={id} />
      <SiteFooter />
    </>
  );
}
