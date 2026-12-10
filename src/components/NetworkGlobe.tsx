import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Network-graph globe: ~80 nodes on a sphere joined to their nearest
 * neighbours by thin lines. Slowly rotates and tilts toward the mouse with
 * eased (lerped) motion. Every few seconds one node pulses red ("threat
 * detected"), then green ("contained"), then returns to normal.
 *
 * Loaded lazily and only on desktop with motion allowed (see HeroArt).
 */
const NODE_COUNT = 80;
const RADIUS = 1.6;
const NEIGHBOURS = 3;
const CYAN = new THREE.Color("#67e8f9");
const RED = new THREE.Color("#f87171");
const GREEN = new THREE.Color("#34d399");

export type ThreatEvent = { node: number; phase: "detected" | "contained" | "clear" };

export default function NetworkGlobe({ onThreat }: { onThreat?: (e: ThreatEvent) => void }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const onThreatRef = useRef(onThreat);
  onThreatRef.current = onThreat;

  useEffect(() => {
    const mount = mountRef.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0, 6);

    /* ---- nodes: evenly spread with a Fibonacci sphere ---- */
    const pos: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NODE_COUNT; i++) {
      const y = 1 - (i / (NODE_COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pos.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(RADIUS));
    }

    /* ---- edges: each node to its nearest neighbours (deduplicated) ---- */
    const edgeSet = new Set<string>();
    pos.forEach((p, i) => {
      pos
        .map((q, j) => [j, p.distanceToSquared(q)] as const)
        .filter(([j]) => j !== i)
        .sort((a, b) => a[1] - b[1])
        .slice(0, NEIGHBOURS)
        .forEach(([j]) => edgeSet.add(i < j ? `${i}-${j}` : `${j}-${i}`));
    });
    const edgeArr = new Float32Array(edgeSet.size * 6);
    let k = 0;
    edgeSet.forEach((key) => {
      const [a, b] = key.split("-").map(Number);
      edgeArr.set([pos[a].x, pos[a].y, pos[a].z, pos[b].x, pos[b].y, pos[b].z], k);
      k += 6;
    });

    const globe = new THREE.Group(); // continuous spin
    const tilt = new THREE.Group(); // mouse-driven tilt
    tilt.add(globe);
    scene.add(tilt);

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(edgeArr, 3));
    const lineMat = new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.16, depthWrite: false });
    globe.add(new THREE.LineSegments(lineGeo, lineMat));

    // faint outer wireframe ring for depth
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(RADIUS * 1.32, RADIUS * 1.325, 128),
      new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = Math.PI / 2.4;
    tilt.add(ring);

    /* ---- node points with per-vertex colours ---- */
    const ptArr = new Float32Array(NODE_COUNT * 3);
    const colArr = new Float32Array(NODE_COUNT * 3);
    pos.forEach((p, i) => {
      ptArr.set([p.x, p.y, p.z], i * 3);
      colArr.set([CYAN.r, CYAN.g, CYAN.b], i * 3);
    });
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute("position", new THREE.BufferAttribute(ptArr, 3));
    const colAttr = new THREE.BufferAttribute(colArr, 3);
    ptGeo.setAttribute("color", colAttr);

    // round, soft-edged sprite (no glow halo)
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.45, "rgba(255,255,255,0.9)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
    const sprite = new THREE.CanvasTexture(c);

    const ptMat = new THREE.PointsMaterial({
      size: 0.075,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    globe.add(new THREE.Points(ptGeo, ptMat));

    /* ---- threat pulse: an expanding ring + bright core at one node ---- */
    const pulseMat = new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const pulse = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.075, 40), pulseMat);
    const coreMat = new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0, depthWrite: false });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), coreMat);
    globe.add(pulse, core);

    const setNodeColor = (i: number, col: THREE.Color) => {
      colArr.set([col.r, col.g, col.b], i * 3);
      colAttr.needsUpdate = true;
    };

    // timeline (ms): detected 0–1400 (red), contained 1400–2600 (green), clear after
    const CYCLE = 4200;
    let threatNode = -1;
    let threatStart = 0;
    let lastPhase: ThreatEvent["phase"] | null = null;

    const startThreat = (now: number) => {
      // pick a node on the side facing the viewer so the pulse is visible
      const worldZ = (i: number) => pos[i].clone().applyMatrix4(globe.matrixWorld).z;
      const front = pos.map((_, i) => i).filter((i) => worldZ(i) > RADIUS * 0.35);
      const pool = front.length ? front : pos.map((_, i) => i);
      threatNode = pool[Math.floor(Math.random() * pool.length)];
      threatStart = now;
      const p = pos[threatNode];
      pulse.position.copy(p);
      core.position.copy(p);
      pulse.lookAt(p.clone().multiplyScalar(2)); // face outward
    };

    /* ---- mouse tilt (lerped) ---- */
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientY / window.innerHeight - 0.5) * 0.6; // tilt around X
      target.y = (e.clientX / window.innerWidth - 0.5) * 0.9; // turn around Y
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    /* ---- sizing ---- */
    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    /* ---- render loop: paused when off-screen or tab hidden ---- */
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let nextThreat = last + 1500;

    const frame = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;

      globe.rotation.y += dt * 0.00012;
      current.x += (target.x - current.x) * 0.045;
      current.y += (target.y - current.y) * 0.045;
      tilt.rotation.x = 0.28 + current.x;
      tilt.rotation.y = current.y;

      if (threatNode < 0 && now >= nextThreat) startThreat(now);
      if (threatNode >= 0) {
        const t = now - threatStart;
        const phase: ThreatEvent["phase"] = t < 1400 ? "detected" : t < 2600 ? "contained" : "clear";
        if (phase !== lastPhase) {
          lastPhase = phase;
          onThreatRef.current?.({ node: threatNode, phase });
        }
        if (phase === "clear") {
          setNodeColor(threatNode, CYAN);
          pulseMat.opacity = 0;
          coreMat.opacity = 0;
          threatNode = -1;
          nextThreat = now + (CYCLE - 2600);
        } else {
          const col = phase === "detected" ? RED : GREEN;
          setNodeColor(threatNode, col);
          pulseMat.color.copy(col);
          coreMat.color.copy(col);
          const local = phase === "detected" ? t / 1400 : (t - 1400) / 1200;
          const wave = (local * (phase === "detected" ? 2 : 1)) % 1; // two pings when detected
          pulse.scale.setScalar(1 + wave * 3.2);
          pulseMat.opacity = 0.75 * (1 - wave);
          coreMat.opacity = phase === "detected" ? 0.95 : 0.85 * (1 - local * 0.5);
        }
      }

      renderer.render(scene, camera);
      if (visible) raf = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      if (!visible) return;
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden;
      if (visible) startLoop();
    });
    io.observe(mount);
    const onVis = () => {
      visible = !document.hidden;
      if (visible) startLoop();
    };
    document.addEventListener("visibilitychange", onVis);
    startLoop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      [lineGeo, ptGeo, pulse.geometry, core.geometry, ring.geometry].forEach((g) => g.dispose());
      [lineMat, ptMat, pulseMat, coreMat, ring.material as THREE.Material].forEach((m) => m.dispose());
      sprite.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0" />;
}
