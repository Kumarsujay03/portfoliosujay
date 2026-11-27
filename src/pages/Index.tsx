import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "@/components/Hero";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Research from "@/components/Research";
import OpenSource from "@/components/OpenSource";
import WritingPreview from "@/components/WritingPreview";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import HomeBackground from "@/components/HomeBackground";
import ScrollToTop from "@/components/ScrollToTop";
import Seo from "@/components/Seo";

type LenisLike = {
  scrollTo: (target: HTMLElement, options?: { offset?: number; immediate?: boolean }) => void;
};

/** Scroll to /#section anchors, including when arriving from another route. */
const useHashScroll = () => {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    let frame = 0;

    const attempt = () => {
      const el = document.getElementById(id);
      if (!el) {
        if (tries++ < 60) frame = requestAnimationFrame(attempt);
        return;
      }
      const lenis = (window as Window & { __lenis?: LenisLike }).__lenis;
      if (lenis) lenis.scrollTo(el, { offset: -64 });
      else el.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    frame = requestAnimationFrame(attempt);
    return () => cancelAnimationFrame(frame);
  }, [hash, key]);
};

const Index = () => {
  useHashScroll();

  return (
    <div className="min-h-screen bg-background scroll-smooth relative overflow-hidden">
      <HomeBackground />
      <div className="relative z-10">
        <Seo
          title="Home"
          description="Sujay Kumar, ML engineer in Bengaluru. Experience, projects, research in progress, open source and writing, each linked to source."
        />
        <main>
          <Hero />
          <Experience hideVolunteer showViewAll animateOnView />
          <Projects animateOnView />
          <Research animateOnView />
          <OpenSource animateOnView />
          <WritingPreview animateOnView />
          <Contact animateOnView />
        </main>
        <Footer />
        <ScrollToTop />
      </div>
    </div>
  );
};

export default Index;
