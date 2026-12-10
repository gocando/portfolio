import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { lockScroll, prefersReducedMotion, unlockScroll } from "../lib/motion";
import { COORDS } from "../data/profile";

/**
 * Opening story, typed character by character (~9–10s): a terminal connects,
 * says hello, traces the network, and identifies the subject; the photo goes
 * from a blurred signal to a locked target. First visit to the home page only, skippable
 * (button / any key / click), never shown under reduced motion.
 * Replay: window.dispatchEvent(new Event("replay-boot")) or ?boot in the URL.
 */
const SEEN_KEY = "go:boot-seen-v2";
const CHAR_MS = 13;
const EXIT_MS = 650;

type Tone = "dim" | "base" | "white" | "cyan" | "green";
type Line = { text: string; tone?: Tone; pause: number; progress?: number; cue?: "signal" | "match" };

const SCRIPT: Line[] = [
  { text: "$ ssh analyst@ops-center", tone: "dim", pause: 320 },
  { text: "> connection established.", pause: 260 },
  { text: "> hello, hacker.", tone: "white", pause: 520 },
  { text: "> loading surveillance modules ........ ok", pause: 200 },
  { text: "> scanning public networks", pause: 950, progress: 900 },
  { text: "> cross-referencing: UF · osceola tech library · github", pause: 320 },
  { text: "> signal acquired. triangulating ...", pause: 650, cue: "signal" },
  { text: `> location: orlando, fl  [${COORDS}]`, pause: 300 },
  { text: "> match found: OCANDO, GRECIA", tone: "cyan", pause: 650, cue: "match" },
  { text: "> classification: defensive cybersecurity", pause: 200 },
  { text: "> status: OPEN TO SOC ROLES", tone: "green", pause: 420 },
  { text: "> opening profile ...", tone: "white", pause: 650 },
];

// Timeline: when each line starts typing, and when it's fully typed
type Timed = Line & { start: number; typed: number };
const TIMELINE: Timed[] = (() => {
  let t = 250;
  return SCRIPT.map((l) => {
    const start = t;
    const typed = start + l.text.length * CHAR_MS;
    t = typed + l.pause;
    return { ...l, start, typed };
  });
})();
const TOTAL = TIMELINE[TIMELINE.length - 1].typed + TIMELINE[TIMELINE.length - 1].pause;
const SIGNAL_AT = TIMELINE.find((l) => l.cue === "signal")!.start;
const MATCH_AT = TIMELINE.find((l) => l.cue === "match")!.typed;

const tone: Record<Tone, string> = {
  dim: "text-white/55",
  base: "text-white/65",
  white: "text-white",
  cyan: "text-cyan-300 font-semibold",
  green: "text-emerald-300",
};

function seen() {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}
function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* private mode: it just plays again next time */
  }
}
const setBootFlag = (v: boolean) => ((window as Window & { __bootActive?: boolean }).__bootActive = v);

export default function BootSequence() {
  const [run, setRun] = useState(0);

  // Decide before the first paint (layout effect) so the page never flashes;
  // the pre-rendered HTML shows a static first frame until this takes over.
  useLayoutEffect(() => {
    // plays on a first visit to the profile page; deep links to other files open directly
    const home = !!import.meta.env.VITE_MEMORY_ROUTER || location.pathname === "/" || location.pathname === "/index.html";
    const play = !prefersReducedMotion() && (new URLSearchParams(location.search).has("boot") || (home && !seen()));
    if (play) {
      setBootFlag(true);
      setRun(1);
    } else {
      document.documentElement.classList.remove("boot-pending");
    }
  }, []);
  const [t, setT] = useState(0);
  const [exiting, setExiting] = useState(false);
  const raf = useRef(0);
  const exitTimer = useRef(0);

  const finish = useCallback(() => {
    cancelAnimationFrame(raf.current);
    window.clearTimeout(exitTimer.current);
    markSeen();
    setExiting(true);
    exitTimer.current = window.setTimeout(() => {
      setRun(0);
      setExiting(false);
      unlockScroll();
      document.body.style.overflow = "";
      setBootFlag(false);
      window.dispatchEvent(new Event("boot-done"));
    }, EXIT_MS);
  }, []);

  useEffect(() => {
    const replay = () => {
      if (prefersReducedMotion()) return;
      setBootFlag(true);
      window.scrollTo(0, 0);
      setRun((r) => r + 1);
    };
    window.addEventListener("replay-boot", replay);
    return () => window.removeEventListener("replay-boot", replay);
  }, []);

  useEffect(() => {
    if (!run) return;
    document.documentElement.classList.remove("boot-pending"); // static first frame → live intro
    setT(0);
    setExiting(false);
    lockScroll();
    document.body.style.overflow = "hidden";
    (document.activeElement as HTMLElement | null)?.blur?.();

    const t0 = performance.now();
    const tick = (now: number) => {
      const e = now - t0;
      setT(e);
      if (e >= TOTAL) finish();
      else raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") return;
      finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf.current);
    };
  }, [run, finish]);

  useEffect(() => () => window.clearTimeout(exitTimer.current), []);

  const visible = useMemo(() => TIMELINE.filter((l) => t >= l.start), [t]);
  if (!run) return null;

  const signal = t >= SIGNAL_AT;
  const matched = t >= MATCH_AT;
  const typingIndex = visible.findIndex((l) => t < l.typed);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Intro animation"
      onClick={finish}
      className="fixed inset-0 z-[120] cursor-pointer overflow-hidden bg-[#02050a]"
      style={{
        clipPath: exiting ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)",
        transition: `clip-path ${EXIT_MS}ms cubic-bezier(.7,0,.3,1)`,
      }}
    >
      <div aria-hidden className="boot-grid absolute inset-0" />
      <div aria-hidden className="boot-scan absolute inset-0" />
      <div aria-hidden className="absolute -right-[15%] top-[10%] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle,rgba(14,116,144,0.22),transparent_65%)]" />

      {/* corner readouts */}
      <div aria-hidden className="absolute left-5 top-4 font-mono text-[10px] tracking-[0.2em] text-white/55">
        OPS-CENTER · TRACE {String(run).padStart(4, "0")}
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
        className="absolute right-4 top-3 z-10 rounded border border-white/15 bg-[#02050a] px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] text-white/65 transition-colors hover:border-cyan-400/50 hover:text-white"
      >
        SKIP INTRO ⏭
      </button>
      <div aria-hidden className="absolute bottom-4 left-5 font-mono text-[10px] tracking-[0.2em] text-white/55">
        T+{(Math.min(t, TOTAL) / 1000).toFixed(2)}s
      </div>
      <div aria-hidden className="absolute bottom-4 right-5 font-mono text-[10px] tracking-[0.2em] text-white/55">
        <span className="md:hidden">TAP ANYWHERE TO SKIP</span>
        <span className="hidden md:inline">PRESS ANY KEY TO SKIP</span>
      </div>

      <div className="relative mx-auto flex h-full max-w-6xl flex-col items-center justify-center gap-10 px-6 md:flex-row md:justify-between md:gap-14">
        {/* terminal */}
        <div className="w-full max-w-2xl font-mono text-[12.5px] leading-[1.9] md:text-[15px]">
          {visible.map((l, i) => {
            const n = Math.min(l.text.length, Math.floor((t - l.start) / CHAR_MS));
            const done = t >= l.typed;
            const pct = l.progress ? Math.min(1, Math.max(0, (t - l.typed) / l.progress)) : 0;
            return (
              <div key={i} className={tone[l.tone ?? "base"]}>
                <span className={i === typingIndex ? "type-caret" : ""}>{l.text.slice(0, n)}</span>
                {l.progress && done && (
                  <span className="ml-3 inline-flex items-center gap-2 align-middle">
                    <span className="relative inline-block h-1.5 w-24 overflow-hidden bg-white/10 md:w-40">
                      <span className="absolute inset-y-0 left-0 bg-cyan-400/80" style={{ width: `${pct * 100}%` }} />
                    </span>
                    <span className="text-[11px] tabular-nums text-white/50">{Math.round(pct * 100)}%</span>
                  </span>
                )}
              </div>
            );
          })}
          {typingIndex === -1 && <span aria-hidden className="type-caret" />}
        </div>

        {/* subject: blurred signal → locked */}
        <div
          aria-hidden
          className="relative shrink-0 transition-all duration-700"
          style={{ opacity: signal ? 1 : 0, transform: signal ? "scale(1)" : "scale(0.94)" }}
        >
          <div className="duotone relative h-48 w-40 overflow-hidden md:h-72 md:w-56">
            <img
              src="/graduation.jpg"
              alt=""
              className="h-full w-full object-cover object-[50%_28%] transition-[filter] duration-700"
              style={{ filter: matched ? "grayscale(1) contrast(1.15) brightness(0.95)" : "grayscale(1) blur(9px) brightness(0.7)" }}
            />
            {!matched && <div className="boot-sweep absolute inset-x-0 h-12" />}
            {/* target box closes in on match */}
            <span
              className="absolute border border-cyan-300/90 transition-all duration-500"
              style={matched ? { left: "26%", top: "10%", width: "48%", height: "40%" } : { left: "4%", top: "4%", width: "92%", height: "92%", opacity: 0.4 }}
            />
            {["left-0 top-0 border-l-2 border-t-2", "right-0 top-0 border-r-2 border-t-2", "left-0 bottom-0 border-l-2 border-b-2", "right-0 bottom-0 border-r-2 border-b-2"].map((c) => (
              <span key={c} className={`absolute h-5 w-5 border-cyan-300 ${c}`} />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em]">
            {matched ? <span className="text-rose-400">● SUBJECT IDENTIFIED</span> : <span className="text-cyan-300/80 blink-soft">ACQUIRING SIGNAL…</span>}
            <span className="hidden text-white/55 md:inline">GO-2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}
