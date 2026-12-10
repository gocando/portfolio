import { lazy, Suspense, useEffect, useState } from "react";
import HeroVisual from "./HeroVisual";
import { canUseRichEffects } from "../lib/motion";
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

export default function HeroArt() {
  const [rich, setRich] = useState(false);
  const [ready, setReady] = useState(false);
  const [log, setLog] = useState<ThreatEvent | null>(null);

  useEffect(() => {
    if (!canUseRichEffects() || !webglAvailable()) return;
    whenIdle(() => setRich(true));
  }, []);

  // fade the globe in shortly after it mounts (the first threat event comes ~1.5s later)
  useEffect(() => {
    if (!rich) return;
    const t = window.setTimeout(() => setReady(true), 450);
    return () => window.clearTimeout(t);
  }, [rich]);

  // Fallback / touch / reduced motion: the existing SVG illustration
  if (!rich) return <HeroVisual className="w-full h-auto" />;

  return (
    <div
      className="relative aspect-square w-full"
      role="img"
      aria-label="Animated network globe: connected nodes where one node at a time is flagged as a threat and then contained"
    >
      {/* SVG stays underneath until the globe has drawn, then fades out */}
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 0 : 1 }}>
        <HeroVisual className="w-full h-auto" />
      </div>
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: ready ? 1 : 0 }}>
        <Suspense fallback={null}>
          <NetworkGlobe
            onThreat={setLog}
          />
        </Suspense>
      </div>

      {/* tiny status readout synced with the pulse */}
      <p
        aria-hidden
        className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] text-white/40"
      >
        {log && log.phase !== "clear" ? (
          log.phase === "detected" ? (
            <>
              <span className="text-red-400/90">● threat detected</span> · node {String(log.node).padStart(2, "0")}
            </>
          ) : (
            <>
              <span className="text-emerald-400/90">● contained</span> · node {String(log.node).padStart(2, "0")}
            </>
          )
        ) : (
          <>
            <span className="text-cyan-300/70">●</span> monitoring 80 nodes
          </>
        )}
      </p>
    </div>
  );
}
