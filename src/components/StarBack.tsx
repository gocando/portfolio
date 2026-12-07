import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";

/** ===== Star geometry =====
 * Kept deliberately subtle: few, small, dim points with a fixed on-screen size
 * (no size attenuation, so nothing near the camera balloons into a blurry blob).
 */
function Starfield({ count = 480 }) {
  const meshRef = useRef<THREE.Points>(null!);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = THREE.MathUtils.randFloat(80, 200);
      const t = THREE.MathUtils.randFloat(0, Math.PI * 2);
      const p = THREE.MathUtils.randFloat(0, Math.PI);
      pos[i * 3] = r * Math.sin(p) * Math.cos(t);
      pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      pos[i * 3 + 2] = r * Math.cos(p);
    }
    return pos;
  }, [count]);

  // small round sprite, no halo
  const sprite = useMemo(() => {
    const s = 32;
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useFrame(({ camera, pointer }, d) => {
    const m = meshRef.current;
    if (!m) return;
    // slow drift + gentle pointer parallax
    m.rotation.y += d * 0.01;
    m.rotation.x += d * 0.004;
    camera.position.x += ((pointer.x ?? 0) * 1.5 - camera.position.x) * 0.03;
    camera.position.y += (-(pointer.y ?? 0) * 1 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={1.8}
        sizeAttenuation={false}
        map={sprite}
        transparent
        depthWrite={false}
        color={"#bfe9f5"}
        opacity={0.3}
      />
    </points>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** ===== Background (hero only) ===== */
export default function StarBack({ visible }: { visible: boolean }) {
  const reduced = usePrefersReducedMotion();

  return (
    <motion.div
      aria-hidden
      initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="pointer-events-none fixed inset-0 -z-10"
    >
      <Canvas
        camera={{ position: [0, 0, 60] }}
        dpr={[1, 1.5]}
        frameloop={reduced || !visible ? "demand" : "always"}
        onCreated={({ gl }) => gl.setClearColor("#080b0f")}
      >
        <Starfield />
      </Canvas>
      {/* soft vignette keeps the centre (where the text is) darkest */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,11,15,0.6)_0%,transparent_55%,rgba(0,0,0,0.6)_100%)]" />
    </motion.div>
  );
}
