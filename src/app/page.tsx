import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Resume from "@/components/Resume";
import ArcGallery from "@/components/ArcGallery";
import TechScroller from "@/components/TechScroller";
import TechGrid from "@/components/TechGrid";
import Footer from "@/components/Footer";
import FooterBanner from "@/components/FooterBanner";
import Projects_v2 from "@/components/Projects.v2";

export default function Home() {
  return (
    <main>
      <Hero />
      <TechGrid />
      {/* <Projects /> */}
      <Projects_v2 />
      <Resume />
      <Footer />
      <FooterBanner />
    </main>
  );
}
