import { useEffect, useRef } from "react";

/**
 * Faint glowing nodes connected by thin lines that follow the mouse and fade
 * out over ~600ms. Canvas overlay, pointer-events: none. Mouse only; the
 * parent decides whether to mount it (not on touch / reduced motion).
 */
const LIFE_MS = 600;
const MIN_GAP = 14; // px between recorded nodes
const RGB = "103, 232, 249"; // cyan-300

type Pt = { x: number; y: number; t: number };

export default function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const pts: Pt[] = [];
    let raf = 0;
    let running = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = () => {
      const now = performance.now();
      while (pts.length && now - pts[0].t > LIFE_MS) pts.shift();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const a = 1 - (now - p.t) / LIFE_MS; // 1 → 0
        if (i > 0) {
          const q = pts[i - 1];
          ctx.strokeStyle = `rgba(${RGB}, ${0.22 * a})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${RGB}, ${0.55 * a})`;
        ctx.shadowColor = `rgba(${RGB}, ${0.6 * a})`;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6 + a * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (pts.length) raf = requestAnimationFrame(draw);
      else running = false; // idle: stop the loop until the mouse moves again
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const last = pts[pts.length - 1];
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < MIN_GAP) return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pts.length > 40) pts.shift();
      if (!running) {
        running = true;
        raf = requestAnimationFrame(draw);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[80] h-screen w-screen" />;
}
