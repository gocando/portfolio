import { useCallback, useEffect, useRef, useState } from "react";
import { lockScroll, prefersReducedMotion, unlockScroll } from "../lib/motion";

export type SkillNode = { title: string; accent?: boolean; items: string[] };

/**
 * Evidence viewer: one inventory node's items on a slowly rotating 3D ring.
 * Drag, arrow keys or buttons to turn; hover pauses; Esc closes. A list view
 * shows everything at a glance. Auto-rotation is off under reduced motion.
 */
export default function EvidenceViewer({
  nodes,
  index,
  onIndex,
  onClose,
}: {
  nodes: SkillNode[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const node = nodes[index];
  const n = node.items.length;
  // Small sets (≤ 6) sit side by side on a shallow arc so every item is visible at once
  // (a flat grid on narrow screens); larger sets use the full rotating ring.
  const arc = n <= 6;
  const step = arc ? (n <= 4 ? 24 : 11) : 360 / n;
  const minA = -(n - 1) * step; // arc mode: angle range [minA, 0]
  const clampA = useCallback((a: number) => (arc ? Math.min(0, Math.max(minA, a)) : a), [arc, minA]);
  const startA = arc ? -Math.floor((n - 1) / 2) * step : 0;

  const ringRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const angle = useRef(0);
  const target = useRef<number | null>(null); // snap target (keys / buttons)
  const paused = useRef(false);
  const drag = useRef<{ x: number; a: number } | null>(null);
  const [front, setFront] = useState(0);
  const [list, setList] = useState(false);
  const [dims, setDims] = useState({ w: 240, r: 420 });
  const flat = arc && n > 3 && typeof window !== "undefined" && (window.innerWidth - 48) / (n + 0.4) < 95;
  const closeRef = useRef<HTMLButtonElement>(null);

  // ring radius from card width and count (cards don't overlap)
  useEffect(() => {
    const calc = () => {
      const small = window.innerWidth < 640;
      let w = Math.round(Math.min(small ? 140 : 240, window.innerHeight * (small ? 0.22 : 0.25)));
      if (arc) {
        w = Math.round(Math.min(w, (window.innerWidth - 48) / (n + 0.4)));
        if (w < 95) w = Math.round(Math.min(150, (window.innerWidth - 56) / 3)); // flat grid, 3 per row
        setDims({ w, r: (w / 2 + (small ? 8 : 18)) / Math.sin(((step / 2) * Math.PI) / 180) });
        return;
      }
      const r = Math.max(w * 1.5, (w / 2 + 24) / Math.tan(Math.PI / Math.max(n, 3)));
      setDims({ w, r: Math.min(r, small ? 280 : Math.max(440, window.innerWidth * 0.52)) });
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, [n, arc, step]);

  // reset when switching node
  useEffect(() => {
    angle.current = startA;
    target.current = null;
    setFront(Math.round(-startA / step));
  }, [index, startA, step]);

  // render loop: auto-rotate, ease to snap target, depth-shade cards
  useEffect(() => {
    if (list) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let last = performance.now();
    let lastFront = -1;
    const frame = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      if (target.current !== null) {
        const d = target.current - angle.current;
        angle.current += d * 0.14;
        if (Math.abs(d) < 0.05) {
          angle.current = target.current;
          target.current = null;
        }
      } else if (!arc && !paused.current && !drag.current && !reduced) {
        angle.current -= dt * 0.012; // slow drift
      }
      const a = angle.current;
      if (ringRef.current) ringRef.current.style.transform = `translateZ(${-dims.r}px) rotateY(${a}deg)`;
      cardsRef.current.forEach((el, i) => {
        if (!el) return;
        const rel = (((i * step + a) % 360) + 540) % 360 - 180; // -180..180, 0 = facing viewer
        const facing = Math.cos((rel * Math.PI) / 180); // 1 front, -1 back
        el.style.opacity = arc ? String(rel > -step / 2 && rel < step / 2 ? 1 : 0.7) : String(0.18 + 0.82 * Math.max(0, facing) ** 1.4);
        el.style.filter = facing > 0.92 ? "none" : `saturate(${0.4 + 0.6 * Math.max(0, facing)})`;
      });
      const f = ((Math.round(-a / step) % n) + n) % n;
      if (f !== lastFront) {
        lastFront = f;
        setFront(f);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [list, dims.r, n, step, arc]);

  const turn = useCallback(
    (dir: 1 | -1) => {
      const base = target.current ?? Math.round(angle.current / step) * step;
      target.current = clampA(base - dir * step);
    },
    [step, clampA]
  );

  // keyboard + scroll lock + focus
  useEffect(() => {
    lockScroll();
    document.body.style.overflow = "hidden";
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") turn(1);
      else if (e.key === "ArrowLeft") turn(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
      document.body.style.overflow = "";
      prev?.focus({ preventScroll: true });
    };
  }, [onClose, turn]);

  const code = `NODE-${String(index + 1).padStart(2, "0")}`;

  return (
    <div role="dialog" aria-modal="true" aria-label={`Evidence viewer: ${node.title}`} className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-[#02060b]/97 backdrop-blur-md" data-lenis-prevent>
      <div aria-hidden className="boot-grid absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(14,116,144,0.22),transparent_65%)]" />

      {/* header */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-cyan-300/[0.1] px-4 py-3 font-mono text-[11px] tracking-[0.18em] sm:px-6">
        <span className="text-white/60">
          EVIDENCE VIEWER · <span className="text-cyan-300/90">{code}</span>
          <span className="hidden sm:inline"> · {node.items.length} ITEMS</span>
        </span>
        <span className="hidden text-white/55 sm:inline">ESC TO CLOSE</span>
      </div>

      {/* title */}
      <div className="relative px-4 pt-5 text-center sm:pt-6">
        <p className="font-mono text-[11px] tracking-[0.22em] text-cyan-300/80">{code} · LOCKER OPEN</p>
        <h2 className="mt-2 font-display text-4xl font-semibold uppercase leading-none text-white sm:text-6xl">{node.title}</h2>
      </div>

      {/* stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        {list ? (
          <ul className="mx-auto grid max-w-4xl grid-cols-2 gap-2 px-5 py-8 sm:grid-cols-3 md:grid-cols-4">
            {node.items.map((s, i) => (
              <li key={s} className="border border-cyan-300/[0.15] bg-[#050c15]/90 px-3 py-3">
                <span className="block font-mono text-[10px] tracking-[0.2em] text-white/55">ITEM {String(i + 1).padStart(2, "0")}</span>
                <span className="mt-1 block font-display text-xl uppercase leading-tight text-white">{s}</span>
              </li>
            ))}
          </ul>
        ) : flat ? (
          <ul className="mx-auto grid grid-cols-3 gap-2 px-4 py-6">
            {node.items.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => (target.current = -i * step)}
                  aria-pressed={i === front}
                  className={`evidence-card w-full text-left ${i === front ? "is-front" : "opacity-70"}`}
                  style={{ width: dims.w, height: dims.w * 1.15 }}
                >
                  <span className="font-mono text-[9px] tracking-[0.18em] text-white/55">
                    {String(i + 1).padStart(2, "0")}/{String(n).padStart(2, "0")}
                  </span>
                  <span className="flex flex-1 items-center font-display text-[16px] font-semibold uppercase leading-[0.95] text-white">{s}</span>
                  <span aria-hidden className="evidence-barcode block h-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div
            className="relative w-full touch-pan-y select-none"
            style={{ height: dims.w * 1.25 + 70, perspective: "1500px", cursor: drag.current ? "grabbing" : "grab" }}
            onPointerEnter={() => (paused.current = true)}
            onPointerLeave={() => {
              paused.current = false;
              drag.current = null;
            }}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, a: angle.current };
              target.current = null;
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              angle.current = clampA(drag.current.a + (e.clientX - drag.current.x) * (arc ? 0.12 : 0.35));
            }}
            onPointerUp={() => {
              drag.current = null;
              target.current = Math.round(angle.current / step) * step; // settle on the nearest item
            }}
          >
            <div ref={ringRef} className="absolute left-1/2 top-1/2" style={{ transformStyle: "preserve-3d" }}>
              {node.items.map((s, i) => (
                <div
                  key={s}
                  ref={(el) => {
                    cardsRef.current[i] = el;
                  }}
                  onClick={arc ? () => (target.current = -i * step) : undefined}
                  className={`evidence-card absolute ${i === front ? "is-front" : ""}`}
                  style={{
                    width: dims.w,
                    height: dims.w * 1.25,
                    left: -dims.w / 2,
                    top: (-dims.w * 1.25) / 2,
                    transform: `rotateY(${i * step}deg) translateZ(${dims.r}px)`,
                  }}
                  aria-hidden={!arc && i !== front}
                >
                  <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.18em] text-white/55 sm:text-[10px]">
                    {dims.w >= 130 && <span>{code}</span>}
                    <span>
                      {String(i + 1).padStart(2, "0")}/{String(n).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex flex-1 items-center">
                    <span className="font-display text-[22px] font-semibold uppercase leading-[0.95] text-white sm:text-[34px]">{s}</span>
                  </div>
                  <div aria-hidden className="evidence-barcode h-5" />
                  {dims.w >= 130 && <p className="mt-1.5 font-mono text-[9px] tracking-[0.18em] text-cyan-300/80 sm:text-[10px]">EVIDENCE · LOGGED</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* controls */}
      <div className="relative flex flex-col items-center gap-4 px-4 pb-4">
        {!list && (
          <>
            <p aria-live="polite" className="font-mono text-[12px] tracking-[0.16em] text-white/70">
              ITEM {String(front + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} ·{" "}
              <span className="text-cyan-200">{node.items[front]}</span>
            </p>
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.16em]">
              <button type="button" onClick={() => turn(-1)} aria-label="Previous item" className="btn-ops px-4 py-2.5">
                ◀
              </button>
              <span className="hidden text-white/55 sm:inline">{arc ? "CLICK OR USE ← → TO SELECT" : "DRAG OR USE ← → TO ROTATE"}</span>
              <button type="button" onClick={() => turn(1)} aria-label="Next item" className="btn-ops px-4 py-2.5">
                ▶
              </button>
            </div>
          </>
        )}
        <div className="flex flex-wrap justify-center gap-1.5 font-mono text-[10px] tracking-[0.14em]">
          {nodes.map((g, i) => (
            <button
              key={g.title}
              type="button"
              onClick={() => onIndex(i)}
              aria-current={i === index ? "true" : undefined}
              className={`border px-2.5 py-1.5 transition-colors ${
                i === index ? "border-cyan-300/60 bg-cyan-300/10 text-cyan-100" : "border-white/10 text-white/55 hover:text-white"
              }`}
            >
              NODE-{String(i + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
      </div>

      {/* bottom nav, same pattern as the file pages */}
      <nav aria-label="Viewer controls" className="relative mx-auto w-full max-w-6xl px-4 pb-5 sm:px-8 sm:pb-7">
        <div aria-hidden className="ops-rule mb-4" />
        <div className="grid grid-cols-2 gap-2 font-mono text-[11px] tracking-[0.14em] sm:grid-cols-3 sm:gap-3">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="group rounded border border-white/[0.1] px-4 py-3 text-left hover:border-cyan-300/40"
          >
            <span className="text-white/55">← BACK TO</span>
            <span className="mt-1 block font-display text-lg uppercase tracking-normal text-white group-hover:text-cyan-200 sm:text-xl">All lockers</span>
          </button>
          <button
            type="button"
            onClick={() => setList((l) => !l)}
            aria-pressed={list}
            className="group rounded border border-white/[0.1] px-4 py-3 text-right hover:border-cyan-300/40 sm:text-center"
          >
            <span className="text-white/55">SWITCH VIEW</span>
            <span className="mt-1 block font-display text-lg uppercase tracking-normal text-white group-hover:text-cyan-200 sm:text-xl">
              {list ? "Ring view" : "List view"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onIndex((index + 1) % nodes.length)}
            className="group col-span-2 rounded border border-white/[0.1] px-4 py-3 text-right hover:border-cyan-300/40 sm:col-span-1"
          >
            <span className="text-white/55">NEXT LOCKER →</span>
            <span className="mt-1 block truncate font-display text-lg uppercase tracking-normal text-white group-hover:text-cyan-200 sm:text-xl">
              {nodes[(index + 1) % nodes.length].title}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
