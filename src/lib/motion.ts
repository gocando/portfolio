import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

/* ---------- Device / preference checks ---------- */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Touch-first devices (phones, tablets): no hover and a coarse pointer. */
export const isTouchDevice = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;

/** Heavy effects (WebGL globe, cursor trail) only run on desktop with motion allowed. */
export const canUseRichEffects = () => !prefersReducedMotion() && !isTouchDevice();

/* ---------- Smooth scroll (Lenis) synced to GSAP ScrollTrigger ---------- */
let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;

export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return;
  lenis = new Lenis({ duration: 1.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}

export function stopSmoothScroll() {
  if (tick) gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = null;
  tick = null;
}

/** Pause / resume page scrolling (used while the project pop-up is open). */
export const lockScroll = () => lenis?.stop();
export const unlockScroll = () => lenis?.start();

/** Sections carry scroll-margin-top (scroll-mt-24 = 96px) for the fixed HUD + nav. */
const SCROLL_MARGIN = 96;

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) {
    // Lenis already honours the element's scroll-margin-top
    lenis.scrollTo(id === "home" ? 0 : el, { immediate });
  } else {
    const y = id === "home" ? 0 : el.getBoundingClientRect().top + window.scrollY - SCROLL_MARGIN;
    window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
  }
}

export { gsap, ScrollTrigger };
