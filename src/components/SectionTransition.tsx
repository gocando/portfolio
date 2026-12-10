import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion, scrollToId } from "../lib/motion";

/**
 * "Route" transition for in-page links (#about, #projects, …):
 * a ~400ms terminal overlay types "> loading <section>..." while the page
 * jumps underneath it, then fades away. Skipped for reduced motion.
 */
const TYPE_MS = 230; // typing time
const HOLD_MS = 120; // fully typed, before revealing
const FADE_MS = 150; // overlay fade-out

export default function SectionTransition() {
  const [line, setLine] = useState<string | null>(null);
  const [fading, setFading] = useState(false);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const clear = () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      history.replaceState(null, "", `#${id}`);

      if (prefersReducedMotion() || busy.current) {
        scrollToId(id, prefersReducedMotion());
        return;
      }

      busy.current = true;
      clear();
      const text = `> decrypting ${id}...`;
      setFading(false);
      setLine("");
      const step = TYPE_MS / text.length;
      for (let i = 1; i <= text.length; i++) {
        timers.current.push(window.setTimeout(() => setLine(text.slice(0, i)), step * i));
      }
      // jump while covered, then reveal
      timers.current.push(
        window.setTimeout(() => {
          scrollToId(id, true);
          setFading(true);
        }, TYPE_MS + HOLD_MS)
      );
      timers.current.push(
        window.setTimeout(() => {
          setLine(null);
          setFading(false);
          busy.current = false;
          // move keyboard focus to the section for screen-reader / keyboard users
          const target = document.getElementById(id);
          target?.setAttribute("tabindex", "-1");
          target?.focus({ preventScroll: true });
        }, TYPE_MS + HOLD_MS + FADE_MS)
      );
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clear();
    };
  }, []);

  if (line === null) return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[90] grid place-items-center bg-[#080b0f]/95 backdrop-blur-sm"
      style={{ opacity: fading ? 0 : 1, transition: `opacity ${FADE_MS}ms ease` }}
    >
      <p className="font-mono text-sm md:text-base text-cyan-300/90">
        {line}
        <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-cyan-300/80 animate-pulse" />
      </p>
    </div>
  );
}
