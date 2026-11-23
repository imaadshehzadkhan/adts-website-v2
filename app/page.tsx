import FloatingNav from "@/components/navigation/FloatingNav";
import HeroVideo from "@/components/hero/HeroVideo";
import TrustWall from "@/components/hero/TrustWall";
import AboutIntro from "@/components/about/AboutIntro";
import WorkShowcase from "@/components/work/WorkShowcase";
import HorizontalWork from "@/components/work/HorizontalWork";
import ServicesExplorer from "@/components/services/ServicesExplorer";
import SchoolSolutions from "@/components/schools/SchoolSolutions";
import Industries from "@/components/industries/Industries";
import Testimonials from "@/components/testimonials/Testimonials";
import Faq from "@/components/faq/Faq";
import FinalCta from "@/components/cta/FinalCta";
import SiteFooter from "@/components/footer/SiteFooter";
import BoldMarquee from "@/components/marquee/BoldMarquee";
import StackLayer from "@/components/motion/StackLayer";
import SectionReveal from "@/components/motion/SectionReveal";

/* The stacked "slide over" effect happens once — the bold word band sliding up over
   the hero — and every later section has its own entrance: from the side or rising up. */
export default function Home() {
  return (
    <main className="home">
      <FloatingNav />
      <div className="stack-group">
        <StackLayer first><HeroVideo /></StackLayer>
        <StackLayer last><BoldMarquee /></StackLayer>
      </div>
      <TrustWall />
      {/* <AboutIntro /> */}
      {/* <SectionReveal from="left"><WorkShowcase /></SectionReveal> */}
      <HorizontalWork />
      <SectionReveal from="right"><ServicesExplorer /></SectionReveal>
      {/* <Industries /> */}
      <SectionReveal from="rise"><Testimonials /></SectionReveal>
      {/* <SchoolSolutions /> */}
      <SectionReveal from="left"><Faq /></SectionReveal>
      <SectionReveal from="rise"><FinalCta /></SectionReveal>
      <SiteFooter />
    </main>
  );
}
