import Header from "@/components/Header";
import RouteScrollToTop from "@/components/RouteScrollToTop";
import { Outlet } from "react-router-dom";
import { Suspense, useEffect } from "react";
import CustomCursor from "@/components/CustomCursor";
import AnimatedFavicon from "@/components/AnimatedFavicon";
import { prefetchRoute } from "@/lib/routePrefetch";
import Lenis from "lenis";

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center px-6">
    <div className="flex items-center gap-3 font-mono text-sm text-muted-foreground">
      <span className="h-2 w-2 animate-pulse rounded-full bg-foreground/70" />
      loading
    </div>
  </div>
);

const AppLayout = () => {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      syncTouch: true,
      touchMultiplier: 1.1,
    });

    (window as Window & { __lenis?: Lenis }).__lenis = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    rafId = requestAnimationFrame(raf);

    return () => {
      delete (window as Window & { __lenis?: Lenis }).__lenis;
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const routesToPrefetch = [
      "/about",
      "/skills",
      "/experience",
      "/research",
      "/open-source",
      "/projects",
      "/certs",
      "/contact",
      "/writing",
      "/writing/intro",
    ];

    const runPrefetch = () => {
      routesToPrefetch.forEach((path) => prefetchRoute(path));
    };

    const win = globalThis as typeof globalThis & {
      requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(runPrefetch, { timeout: 1200 });
      return () => win.cancelIdleCallback?.(id);
    }

    const timeout = setTimeout(runPrefetch, 800);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <>
      <AnimatedFavicon />
      <CustomCursor />
      <RouteScrollToTop />
      <Header />
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </>
  );
};

export default AppLayout;
