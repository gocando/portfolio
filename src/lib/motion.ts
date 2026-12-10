/**
 * Motion helpers. GSAP, ScrollTrigger, ScrambleText and Lenis are loaded
 * on demand (after first paint), so they never delay the page appearing.
 */
import type Lenis from "lenis";

/* ---------- Device / preference checks (sync, no libraries) ---------- */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Touch-first devices (phones, tablets): no hover and a coarse pointer. */
export const isTouchDevice = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;

/** Heavy effects (WebGL globe, cursor trail) only run on desktop with motion allowed. */
export const canUseRichEffects = () => !prefersReducedMotion() && !isTouchDevice();

/* ---------- Lazy animation libraries ---------- */
type MotionLib = {
  gsap: typeof import("gsap").default;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
};
let libPromise: Promise<MotionLib> | null = null;

export function loadMotion(): Promise<MotionLib> {
  if (!libPromise) {
    libPromise = Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/ScrambleTextPlugin")]).then(
      ([g, st, sc]) => {
        g.default.registerPlugin(st.ScrollTrigger, sc.ScrambleTextPlugin);
        return { gsap: g.default, ScrollTrigger: st.ScrollTrigger };
      }
    );
  }
  return libPromise;
}

/** Recalculate scroll-driven animations (e.g. after a page change). No-op until loaded. */
export function refreshScrollTriggers() {
  libPromise?.then(({ ScrollTrigger }) => ScrollTrigger.refresh());
}

/* ---------- Smooth scroll (Lenis) synced to GSAP ScrollTrigger ---------- */
let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;
let stopped = false;
let cancelled = false;

export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return;
  cancelled = false;
  Promise.all([import("lenis"), loadMotion()]).then(([{ default: LenisCtor }, { gsap, ScrollTrigger }]) => {
    if (lenis || cancelled) return;
    lenis = new LenisCtor({ duration: 1.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    if (stopped) lenis.stop();
  });
}

export function stopSmoothScroll() {
  cancelled = true;
  const t = tick;
  if (t) libPromise?.then(({ gsap }) => gsap.ticker.remove(t));
  lenis?.destroy();
  lenis = null;
  tick = null;
}

/** Pause / resume page scrolling (intro, menus). */
export const lockScroll = () => {
  stopped = true;
  lenis?.stop();
};
export const unlockScroll = () => {
  stopped = false;
  lenis?.start();
};

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}
