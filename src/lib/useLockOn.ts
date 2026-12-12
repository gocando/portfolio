import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./motion";

export type LockPhase = "idle" | "locating" | "triangulating" | "locked";

/** Tracking sequence (locating → triangulating → locked). Waits for the intro to finish. */
export function useLockOn() {
  const [phase, setPhase] = useState<LockPhase>("idle");
  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase("locked");
      return;
    }
    const ids: number[] = [];
    const start = () => {
      ids.forEach((t) => window.clearTimeout(t));
      setPhase("locating");
      ids.push(window.setTimeout(() => setPhase("triangulating"), 1000));
      ids.push(window.setTimeout(() => setPhase("locked"), 2100));
    };
    window.addEventListener("boot-done", start);
    const bootActive = (window as Window & { __bootActive?: boolean }).__bootActive;
    if (!bootActive) ids.push(window.setTimeout(start, 350));
    return () => {
      ids.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("boot-done", start);
    };
  }, []);
  return phase;
}
