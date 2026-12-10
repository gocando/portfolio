import { useCallback, useEffect, useRef, useState } from "react";
import { lockScroll, prefersReducedMotion, unlockScroll } from "../lib/motion";

/**
 * Opening story: a terminal says hello, runs a trace, and "identifies" the
 * subject before the site opens. ~5s, first visit only, skippable (button,
 * Esc / any key, click). Never shown under reduced motion.
 * Replay: window.dispatchEvent(new Event("replay-boot")) or ?boot in the URL.
 */
const SEEN_KEY = "go:boot-seen-v1";

type Line = { at: number; text: string; tone?: "dim" | "cyan" | "green" | "white"; progress?: boolean };

const SCRIPT: Line[] = [
  { at: 0, text: "$ ./trace --target unknown", tone: "dim" },
  { at: 450, text: "> hello, hacker.", tone: "white" },
  { at: 950, text: "> initializing trace modules ........ ok" },
  { at: 1400, text: "> scanning network nodes", progress: true },
  { at: 2450, text: "> correlating: education · experience · projects" },
  { at: 2950, text: "> match found: OCANDO, GRECIA", tone: "cyan" },
  { at: 3550, text: "> status: OPEN TO SOC ROLES", tone: "green" },
  { at: 4000, text: "> access granted. opening dossier", tone: "white" },
];
const IDENTIFY_AT = 2950;
const EXIT_AT = 4750;
const EXIT_MS = 550;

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
    /* private mode: fine, it just plays again next time */
  }
}

const toneClass = {
  dim: "text-white/40",
  cyan: "text-cyan-300 font-semibold",
  green: "text-emerald-300",
  white: "text-white/90",
};

export default function BootSequence() {
  const [run, setRun] = useState(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return 0;
    const force = new URLSearchParams(location.search).has("boot");
    if (!force && seen()) return 0;
    (window as Window & { __bootActive?: boolean }).__bootActive = true;
    return 1;
  }); // increments per play
  const [elapsed, setElapsed] = useState(0);
  const [exiting, setExiting] = useState(false);
  const timers = useRef<number[]>([]);
  const skipRef = useRef<HTMLButtonElement>(null);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const finish = useCallback(() => {
    clear();
    markSeen();
    setExiting(true);
    timers.current.push(
      window.setTimeout(() => {
        setRun(0);
        setExiting(false);
        unlockScroll();
        document.body.style.overflow = "";
        (window as Window & { __bootActive?: boolean }).__bootActive = false;
        window.dispatchEvent(new Event("boot-done"));
      }, EXIT_MS)
    );
  }, []);

  // decide whether to play on first load; listen for replay requests
  useEffect(() => {
    const replay = () => {
      if (prefersReducedMotion()) return;
      (window as Window & { __bootActive?: boolean }).__bootActive = true;
      window.scrollTo(0, 0);
      setRun((r) => r + 1);
    };
    window.addEventListener("replay-boot", replay);
    return () => window.removeEventListener("replay-boot", replay);
  }, []);

  // play the script
  useEffect(() => {
    if (!run) return;
    clear();
    setElapsed(0);
    setExiting(false);
    lockScroll();
    document.body.style.overflow = "hidden";
    // drop focus from whatever started the replay so a skip key doesn't re-trigger it
    (document.activeElement as HTMLElement | null)?.blur?.();

    const marks = [...SCRIPT.map((l) => l.at), IDENTIFY_AT, 1700, 2000, 2300];
    marks.forEach((m) => timers.current.push(window.setTimeout(() => setElapsed((e) => Math.max(e, m)), m)));
    timers.current.push(window.setTimeout(finish, EXIT_AT));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") return; // let keyboard users reach the Skip button
      finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clear();
    };
  }, [run, finish]);

  if (!run) return null;

  const progress = Math.min(1, Math.max(0, (elapsed - 1400) / 900));
  const identified = elapsed >= IDENTIFY_AT;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Intro animation"
      onClick={finish}
      className="boot fixed inset-0 z-[120] cursor-pointer overflow-hidden bg-[#05070a]"
      style={{
        clipPath: exiting ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)",
        transition: `clip-path ${EXIT_MS}ms cubic-bezier(.7,0,.3,1)`,
      }}
    >
      {/* faint grid + scanlines */}
      <div aria-hidden className="boot-grid absolute inset-0" />
      <div aria-hidden className="boot-scan absolute inset-0" />

      {/* corner readouts */}
      <div aria-hidden className="absolute left-5 top-4 font-mono text-[10px] tracking-widest text-white/30">
        TRACE SESSION · {String(run).padStart(4, "0")}
      </div>
      <button
        ref={skipRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
        className="absolute right-4 top-3 z-10 rounded-md border border-white/15 bg-[#05070a] px-3 py-1.5 font-mono text-[11px] text-white/60 transition-colors hover:border-cyan-400/50 hover:text-white"
      >
        Skip intro ⏭
      </button>
      <div aria-hidden className="absolute bottom-4 left-5 font-mono text-[10px] tracking-widest text-white/25">
        28.5384° N · 81.3789° W
      </div>
      <div aria-hidden className="absolute bottom-4 right-5 font-mono text-[10px] tracking-widest text-white/25">
        <span className="md:hidden">tap anywhere to skip</span>
        <span className="hidden md:inline">press any key to skip</span>
      </div>

      <div className="relative mx-auto flex h-full max-w-5xl flex-col items-center justify-center gap-10 px-6 md:flex-row md:justify-between md:gap-16">
        {/* terminal */}
        <div className="w-full max-w-xl font-mono text-[13px] leading-7 md:text-[15px]">
          {SCRIPT.filter((l) => elapsed >= l.at).map((l) => (
            <div key={l.at} className={toneClass[l.tone ?? "dim"] ?? "text-white/60"}>
              <span className="boot-type" style={{ ["--n" as string]: l.text.length }}>
                {l.tone ? l.text : <span className="text-white/60">{l.text}</span>}
              </span>
              {l.progress && (
                <span className="ml-3 inline-flex items-center gap-2 align-middle">
                  <span className="relative inline-block h-1.5 w-24 overflow-hidden rounded-full bg-white/10 md:w-32">
                    <span
                      className="absolute inset-y-0 left-0 bg-cyan-400/80 transition-[width] duration-300"
                      style={{ width: `${progress * 100}%` }}
                    />
                  </span>
                  <span className="text-[11px] text-white/40 tabular-nums">{Math.round(progress * 100)}%</span>
                </span>
              )}
            </div>
          ))}
          <span aria-hidden className="boot-caret inline-block h-4 w-2 translate-y-0.5 bg-cyan-300/80" />
        </div>

        {/* subject identification */}
        <div
          aria-hidden
          className="relative shrink-0 transition-all duration-500"
          style={{ opacity: identified ? 1 : 0, transform: identified ? "scale(1)" : "scale(0.94)" }}
        >
          <div className="boot-target relative h-44 w-36 md:h-64 md:w-52">
            <img
              src="/graduation.jpg"
              alt=""
              className="h-full w-full object-cover object-[50%_30%] grayscale contrast-125 brightness-90"
            />
            <div className="absolute inset-0 bg-cyan-500/10 mix-blend-color" />
            {identified && <div className="boot-sweep absolute inset-x-0 h-10" />}
            {["left-0 top-0 border-l-2 border-t-2", "right-0 top-0 border-r-2 border-t-2", "left-0 bottom-0 border-l-2 border-b-2", "right-0 bottom-0 border-r-2 border-b-2"].map(
              (c) => (
                <span key={c} className={`boot-corner absolute h-5 w-5 border-cyan-300 ${c}`} />
              )
            )}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[10px] tracking-widest">
            <span className="text-cyan-300/90">SUBJECT IDENTIFIED</span>
            <span className="hidden text-white/40 md:inline">GO-2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}
