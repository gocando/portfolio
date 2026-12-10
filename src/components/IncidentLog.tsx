import { useEffect, useRef } from "react";
import { loadMotion, prefersReducedMotion } from "../lib/motion";

export type Job = {
  role: string;
  org: string;
  place: string;
  dates: string; // e.g. "September 2026 – Present"
  current?: boolean;
  compact?: boolean;
  bullets: string[];
};

const MONTHS: Record<string, string> = {
  january: "JAN", february: "FEB", march: "MAR", april: "APR", may: "MAY", june: "JUN",
  july: "JUL", august: "AUG", september: "SEP", october: "OCT", november: "NOV", december: "DEC",
};

/** "September 2026 – Present" → "SEP 2026 → PRESENT" */
function stamp(dates: string) {
  return dates
    .split(/\s*[–-]\s*/)
    .map((part) => {
      const [m, y] = part.trim().split(/\s+/);
      return y ? `${MONTHS[m.toLowerCase()] ?? m.toUpperCase()} ${y}` : part.trim().toUpperCase();
    })
    .join(" → ");
}

/**
 * Experience as a scroll-driven incident log: timestamped entries reveal one by
 * one, and a vertical line fills as you scroll. Static under reduced motion.
 */
export default function IncidentLog({ jobs }: { jobs: Job[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = wrap.current;
    const line = fill.current;
    if (!root || !line) return;
    const entries = Array.from(root.querySelectorAll<HTMLElement>(".log-entry"));

    const dot = head.current;
    if (prefersReducedMotion()) {
      line.style.transform = "scaleY(1)";
      if (dot) dot.style.display = "none";
      entries.forEach((el) => el.classList.add("lit"));
      return;
    }

    // entries already on screen when the page opens stay visible (no flash, fast first paint)
    const below = entries.filter((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) {
        el.classList.add("lit");
        return false;
      }
      el.style.visibility = "hidden";
      return true;
    });

    let dead = false;
    let revert = () => {};
    loadMotion().then(({ gsap }) => {
      if (dead) return;
      const ctx = gsap.context(() => {
        const st = { trigger: root, start: "top 70%", end: "bottom 65%", scrub: 0.6 };
        gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: st });
        // glowing playhead riding the tip of the line
        if (dot) gsap.fromTo(dot, { top: "0%" }, { top: "100%", ease: "none", scrollTrigger: { ...st } });
        below.forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, x: -18 },
            {
              autoAlpha: 1,
              x: 0,
              duration: 0.6,
              ease: "power2.out",
              scrollTrigger: {
                trigger: el,
                start: "top 80%",
                once: true,
                onEnter: () => {
                  el.classList.add("lit", "parsing");
                  window.setTimeout(() => el.classList.remove("parsing"), 900);
                  // timestamp decrypts into place
                  const t = el.querySelector("time");
                  if (t) gsap.to(t, { duration: 0.7, scrambleText: { text: t.textContent ?? "", chars: "0123456789→-", speed: 1 } });
                },
              },
            }
          );
        });
      }, root);
      revert = () => ctx.revert();
    });

    return () => {
      dead = true;
      revert();
      below.forEach((el) => (el.style.visibility = ""));
    };
  }, []);

  return (
    <div ref={wrap} className="relative">
      {/* track + scroll-filled line */}
      <div aria-hidden className="absolute left-[7px] top-3 bottom-3 w-px bg-white/[0.08]" />
      <div
        ref={fill}
        aria-hidden
        className="absolute left-[7px] top-3 bottom-3 w-px origin-top bg-gradient-to-b from-emerald-400/90 via-cyan-400/80 to-cyan-400/40"
        style={{ transform: "scaleY(0)" }}
      />
      <span ref={head} aria-hidden className="log-head absolute left-[7px] top-3 -translate-x-1/2 -translate-y-1/2" />

      <ol className="space-y-6">
        {jobs.map((j, i) => (
          <li key={j.role} className={`log-entry relative pl-9 md:pl-12 ${j.current ? "is-current" : ""}`}>
            <span aria-hidden className="log-dot absolute left-0 top-[22px] grid h-[15px] w-[15px] place-items-center rounded-full border border-white/15 bg-[#080b0f]">
              <span className="h-[7px] w-[7px] rounded-full bg-white/25" />
            </span>

            <div className={`log-card card card-hover relative overflow-hidden ${j.compact ? "p-5" : "p-6 md:p-7"} ${j.current ? "border-emerald-400/25" : ""}`}>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-wide">
                <time className={j.current ? "text-emerald-300/90" : "text-cyan-300/70"}>[{stamp(j.dates)}]</time>
                <span className="text-white/50">entry {String(jobs.length - i).padStart(2, "0")}</span>
                {j.current && <span className="text-emerald-300/90">● ACTIVE</span>}
              </p>

              <h2 className={`mt-2 ${j.compact ? "text-lg" : "text-xl"} font-semibold flex flex-wrap items-center gap-2.5`}>
                {j.role}
                {j.current && (
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 font-sans text-[11px] font-medium text-emerald-300">
                    Current
                  </span>
                )}
              </h2>
              <p className="mt-1 text-sm text-white/50">
                {j.org} · {j.place}
              </p>
              <ul className={`${j.compact ? "mt-3 text-sm text-white/60" : "mt-4 text-[15px] text-white/70"} space-y-2 leading-relaxed`}>
                {j.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span aria-hidden className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-cyan-400/80" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
