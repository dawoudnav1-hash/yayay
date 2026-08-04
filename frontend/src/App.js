import { useEffect, useState } from "react";
import Lenis from "lenis";
import "@/App.css";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import SocialProof from "@/components/SocialProof";
import Manifesto from "@/components/Manifesto";
import Solution from "@/components/Solution";
import HowItWorks from "@/components/HowItWorks";
import Capabilities from "@/components/Capabilities";
import WhyVert from "@/components/WhyVert";
import Roi from "@/components/Roi";
import Security from "@/components/Security";
import Faq from "@/components/Faq";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import DemoModal from "@/components/DemoModal";
import { Toaster } from "@/components/ui/sonner";

export default function App() {
  const [demoOpen, setDemoOpen] = useState(false);
  const openDemo = () => setDemoOpen(true);

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    let raf;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="App font-sans" data-testid="vert-landing-page">
      <Header onBookDemo={openDemo} />
      <main>
        <Hero onBookDemo={openDemo} />
        <SocialProof />
        <Manifesto />
        <Solution />
        <HowItWorks />
        <Capabilities />
        <WhyVert />
        <Roi />
        <Security />
        <Faq />
        <FinalCta onBookDemo={openDemo} />
      </main>
      <Footer />
      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
      <Toaster position="bottom-right" />
    </div>
  );
}
