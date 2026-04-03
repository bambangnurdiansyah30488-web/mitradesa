import React, { useEffect, useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import Lenis from "lenis";
import { CustomCursor } from "../ui/CustomCursor";
import { AdaptiveHeader } from "../nav/Header";
import { GlobalFooter } from "../ui/GlobalFooter";
import { ScrollToTop } from "./ScrollToTop";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const progressBarX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
  });

  useEffect(() => {
    const lenis = new Lenis();
    (window as any).lenis = lenis; // Make it accessible for ScrollToTop reset

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => {
      lenis.destroy();
      delete (window as any).lenis;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="public-light relative min-h-screen bg-white text-[#262626] overflow-x-hidden"
    >
      <ScrollToTop />
      <CustomCursor />

      {/* progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1 z-[100] bg-[#FF7F11]/10 pointer-events-none">
        <motion.div
          style={{ scaleX: progressBarX, originX: 0 }}
          className="h-full bg-[#FF7F11]"
        />
      </div>

      <div className="grain-layer pointer-events-none" />

      <AdaptiveHeader />

      <main className="relative z-10">{children}</main>

      <GlobalFooter />
    </div>
  );
}
