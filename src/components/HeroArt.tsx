import { lazy, Suspense, useEffect, useState } from "react";
import HeroVisual from "./HeroVisual";
import { canUseRichEffects, prefersReducedMotion } from "../lib/motion";
import type { ThreatEvent } from "./NetworkGlobe";

// three.js is only downloaded on desktop, after the page has loaded and gone idle
const NetworkGlobe = lazy(() => import("./NetworkGlobe"));

function whenIdle(cb: () => void) {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
    .requestIdleCallback;
  const go = () => (ric ? ric(cb, { timeout: 2500 }) : window.setTimeout(cb, 600));
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Phase = "idle" | "locating" | "triangulating" | "locked";

/** Tracking sequence: locating → triangulating → locked, started after the intro. */
function useLockOn() {
  const [phase, setPhase] = useState<Phase>(() => (prefersReducedMotion() ? "locked" : "idle"));
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ids: number[] = [];
    const start = () => {
      ids.forEach((t) => window.clearTimeout(t));
      setPhase("locating");
      ids.push(window.setTimeout(() => setPhase("triangulating"), 1100));
      ids.push(window.setTimeout(() => setPhase("locked"), 2300));
    };
    // replaying the intro re-runs the lock-on afterwards
    window.addEventListener("boot-done", start);
    const bootActive = (window as Window & { __bootActive?: boolean }).__bootActive;
    if (!bootActive) ids.push(window.setTimeout(start, 400));
    return () => {
      ids.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("boot-done", start);
    };
  }, []);
  return phase;
}

function Corner({ className }: { className: string }) {
  return <span aria-hidden className={`absolute h-4 w-4 border-cyan-300/50 ${className}`} />;
}

function TrackingOverlay({ phase, threat }: { phase: Phase; threat: ThreatEvent | null }) {
  const locked = phase === "locked";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 font-mono text-[10px] tracking-widest">
      {/* frame corners */}
      <Corner className="left-0 top-0 border-l border-t" />
      <Corner className="right-0 top-0 border-r border-t" />
      <Corner className="left-0 bottom-0 border-l border-b" />
      <Corner className="right-0 bottom-0 border-r border-b" />

      {/* crosshair */}
      <span className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-transparent via-cyan-300/20 to-transparent" />
      <span className="absolute top-0 bottom-0 left-1/2 w-px bg-gradient-to-b from-transparent via-cyan-300/20 to-transparent" />

      {/* converging reticle */}
      <svg viewBox="0 0 100 100" className="absolute left-1/2 top-1/2 h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2 overflow-visible">
        <circle
          cx="50"
          cy="50"
          r={locked ? 18 : 46}
          fill="none"
          stroke={locked ? "rgba(52,211,153,0.75)" : "rgba(103,232,249,0.45)"}
          strokeWidth="0.8"
          strokeDasharray={locked ? "0" : "3 5"}
          style={{ transition: "r 900ms cubic-bezier(.2,.8,.2,1), stroke 400ms ease" }}
          className={phase === "locating" || phase === "triangulating" ? "reticle-spin" : ""}
        />
        {locked &&
          [0, 90, 180, 270].map((a) => (
            <line key={a} x1="50" y1="27" x2="50" y2="22" stroke="rgba(52,211,153,0.85)" strokeWidth="1" transform={`rotate(${a} 50 50)`} />
          ))}
      </svg>

      {/* readouts */}
      <p className="absolute left-3 top-2.5 text-white/50">
        TRACKING · <span className="text-cyan-300/80">SUBJECT GO-2026</span>
      </p>
      <p className="absolute right-3 top-2.5 text-right text-white/50">
        28.5384° N
        <br />
        81.3789° W
      </p>
      <p className="absolute bottom-2.5 left-3">
        {phase === "idle" && <span className="text-white/50">STANDBY</span>}
        {phase === "locating" && <span className="text-cyan-300/80 blink-soft">LOCATING SUBJECT…</span>}
        {phase === "triangulating" && <span className="text-cyan-300/80 blink-soft">TRIANGULATING…</span>}
        {locked && (
          <span className="text-emerald-300/90">
            ● SUBJECT LOCKED <span className="text-white/50">· ORLANDO, FL</span>
          </span>
        )}
      </p>
      <p className="absolute bottom-2.5 right-3 text-right">
        {threat && threat.phase !== "clear" ? (
          threat.phase === "detected" ? (
            <span className="text-red-400/90">● THREAT · NODE {String(threat.node).padStart(2, "0")}</span>
          ) : (
            <span className="text-emerald-400/90">● CONTAINED · NODE {String(threat.node).padStart(2, "0")}</span>
          )
        ) : (
          <span className="text-white/50">MONITORING NETWORK</span>
        )}
      </p>
    </div>
  );
}

export default function HeroArt() {
  const [rich, setRich] = useState(false);
  const [ready, setReady] = useState(false);
  const [threat, setThreat] = useState<ThreatEvent | null>(null);
  const phase = useLockOn();

  useEffect(() => {
    if (!canUseRichEffects() || !webglAvailable()) return;
    whenIdle(() => setRich(true));
  }, []);

  // fade the globe in shortly after it mounts
  useEffect(() => {
    if (!rich) return;
    const t = window.setTimeout(() => setReady(true), 450);
    return () => window.clearTimeout(t);
  }, [rich]);

  return (
    <div
      className="relative aspect-square w-full"
      role="img"
      aria-label="Tracking display: a network of connected nodes locks onto the subject in Orlando, Florida"
    >
      <div className="absolute inset-[7%] transition-opacity duration-700" style={{ opacity: rich && ready ? 0 : 1 }}>
        <HeroVisual className="w-full h-auto" />
      </div>
      {rich && (
        <div className="absolute inset-[5%] transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
          <Suspense fallback={null}>
            <NetworkGlobe onThreat={setThreat} />
          </Suspense>
        </div>
      )}
      <TrackingOverlay phase={phase} threat={rich ? threat : null} />
    </div>
  );
}
