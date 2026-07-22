import FloatingNav from "@/components/navigation/FloatingNav";
import HeroSection from "@/components/hero/HeroSection";
import CinematicSection from "@/components/video/CinematicSection";

export default function Home() {
  return (
    <main>
      <FloatingNav />
      <HeroSection />
      <CinematicSection />
    </main>
  );
}
