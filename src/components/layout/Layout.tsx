import { useEffect, useLayoutEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";
import { TransitionProvider } from "../../lib/transition";
import { canUseRichEffects, refreshScrollTriggers, scrollToTop, startSmoothScroll, stopSmoothScroll } from "../../lib/motion";
import Backdrop from "./Backdrop";
import TopBar from "./TopBar";
import Footer from "./Footer";
import BootSequence from "../BootSequence";
import CursorTrail from "../CursorTrail";

function RouteEffects() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    scrollToTop();
  }, [pathname]);
  useEffect(() => {
    // new page content: recalculate scroll-driven animations
    const t = window.setTimeout(refreshScrollTriggers, 120);
    return () => window.clearTimeout(t);
  }, [pathname]);
  return null;
}

export default function Layout() {
  const [rich, setRich] = useState(false);
  useEffect(() => setRich(canUseRichEffects()), []);

  // smooth scrolling (and its libraries) start once the page has loaded
  useEffect(() => {
    const begin = () => startSmoothScroll();
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      window.removeEventListener("load", begin);
      stopSmoothScroll();
    };
  }, []);

  return (
      <TransitionProvider>
        <Backdrop />
        <BootSequence />
        <TopBar />
        {rich && <CursorTrail />}
        <RouteEffects />
        <main id="main" className="relative min-h-svh pt-12">
          <Outlet />
        </main>
        <Footer />
      </TransitionProvider>
  );
}
