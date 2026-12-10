import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/motion";

/**
 * Heading text that "decrypts" when it scrolls into view: it scrambles through
 * random characters in a monospace face, then resolves to the real text (~0.8s).
 * The real text is in the HTML from the start (SEO, screen readers, no-JS).
 */
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/\\[]{}=+";

export default function DecryptText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let tween: gsap.core.Tween | null = null;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: () => {
        el.classList.add("decrypting");
        tween = gsap.to(el, {
          duration: 0.8,
          ease: "none",
          scrambleText: { text, chars: CHARS, revealDelay: 0.15, speed: 0.9, tweenLength: false },
          onComplete: () => el.classList.remove("decrypting"),
        });
      },
    });

    return () => {
      st.kill();
      tween?.kill();
      el.classList.remove("decrypting");
      el.textContent = text;
    };
  }, [text]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {text}
    </span>
  );
}
