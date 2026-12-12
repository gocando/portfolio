import { useEffect, useRef, useState } from "react";

/**
 * Fades content up when it scrolls into view. Tiny IntersectionObserver +
 * CSS (no animation library). Shown immediately under reduced motion.
 */
export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number; y?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "in">("static");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // already visible when the page opens: leave it alone (fast, no flash)
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState("hidden");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("in");
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -5% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={state === "static" ? undefined : `reveal ${state === "in" ? "is-in" : ""}`}
      style={state !== "static" && delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
