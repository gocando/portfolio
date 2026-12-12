import { useEffect, useRef } from "react";
import { loadMotion, prefersReducedMotion } from "../lib/motion";
import { hasNavigated } from "../lib/transitionContext";

/**
 * Heading text that "decrypts" when it scrolls into view: it scrambles through
 * random characters in a monospace face, then resolves to the real text (~0.8s).
 * The real text is in the HTML from the start (SEO, screen readers, no-JS).
 */
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/\\[]{}=+";
const CHARS_DISPLAY = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/**
 * mono: scramble in the monospace face (small headings). Big display titles
 * keep their own face so their width (and the layout below) stays put.
 */
export default function DecryptText({ text, className = "", mono = true }: { text: string; className?: string; mono?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    // on the page someone lands on, headings already on screen render plainly (fast first paint, no shift)
    if (!hasNavigated() && el.getBoundingClientRect().top < window.innerHeight) return;

    let dead = false;
    let cleanup = () => {};
    loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (dead) return;
      let tween: gsap.core.Tween | null = null;
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => {
          // lock the heading's height so scrambling never moves the content below
          const box = el.parentElement;
          if (box) box.style.minHeight = `${box.offsetHeight}px`;
          el.classList.add(mono ? "decrypting" : "decrypting-display");
          tween = gsap.to(el, {
            duration: 0.8,
            ease: "none",
            scrambleText: { text, chars: mono ? CHARS : CHARS_DISPLAY, revealDelay: 0.15, speed: 0.9, tweenLength: false },
            onComplete: () => {
              el.classList.remove("decrypting", "decrypting-display");
              if (box) box.style.minHeight = "";
            },
          });
        },
      });
      cleanup = () => {
        st.kill();
        tween?.kill();
      };
    });

    return () => {
      dead = true;
      cleanup();
      el.classList.remove("decrypting", "decrypting-display");
      if (el.parentElement) el.parentElement.style.minHeight = "";
      el.textContent = text;
    };
  }, [text, mono]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {text}
    </span>
  );
}
