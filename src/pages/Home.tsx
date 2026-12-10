import { lazy, Suspense, useEffect, useState } from "react";
import { FileLink } from "../lib/transition";
import { usePageTitle } from "../lib/transitionContext";
import { canUseRichEffects } from "../lib/motion";
import { useLockOn } from "../lib/useLockOn";
import { COORDS, FILES, RESUME } from "../data/profile";
import type { ThreatEvent } from "../components/NetworkGlobe";

// three.js only on desktop, after load + idle
const NetworkGlobe = lazy(() => import("../components/NetworkGlobe"));

function useGlobe() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!canUseRichEffects()) return;
    try {
      const c = document.createElement("canvas");
      if (!(c.getContext("webgl2") || c.getContext("webgl"))) return;
    } catch {
      return;
    }
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const go = () => (ric ? ric(() => setOn(true), { timeout: 2500 }) : window.setTimeout(() => setOn(true), 600));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  }, []);
  return on;
}

const DATA: [string, React.ReactNode][] = [
  ["Base", "Orlando, FL"],
  ["Assignment", "Technology Associate · Osceola Tech Library"],
  ["Education", "B.S. Computer Science · University of Florida · Cum Laude ’26"],
  ["Specialty", "Defensive Cybersecurity · SOC analysis · Threat detection · Incident response"],
  ["Certification", "CompTIA Security+ (in progress)"],
  ["Status", <span className="text-emerald-300">● Open to SOC roles</span>],
];

const TICKER = [
  "INTEL FEED",
  "SUBJECT ACTIVE IN ORLANDO, FL",
  "TOOLS: SPLUNK · WIRESHARK · NMAP · BURP SUITE · NESSUS",
  "PLATFORMS: LINUX · WINDOWS · ACTIVE DIRECTORY",
  "LANGUAGES: PYTHON · SQL · BASH · POWERSHELL · C++",
  "BUILDS: REACT · DJANGO · NODE",
  "CERT IN PROGRESS: COMPTIA SECURITY+",
  "STATUS: OPEN TO SOC ROLES",
];

function PhaseLabel({ phase }: { phase: ReturnType<typeof useLockOn> }) {
  if (phase === "locked") return <span className="text-rose-400">● SUBJECT LOCKED</span>;
  if (phase === "idle") return <span className="text-white/50">STANDBY</span>;
  return <span className="text-cyan-300/90 blink-soft">{phase === "locating" ? "LOCATING SUBJECT…" : "TRIANGULATING…"}</span>;
}

export default function Home() {
  usePageTitle("");
  const phase = useLockOn();
  const globe = useGlobe();
  const [threat, setThreat] = useState<ThreatEvent | null>(null);
  const locked = phase === "locked";

  return (
    <>
      {/* ================= PROFILE OF INTEREST ================= */}
      <section className="relative overflow-hidden" aria-label="Profile of interest">
        <div className="relative mx-auto grid min-h-[calc(100svh-3rem)] max-w-[1400px] items-center gap-10 px-5 sm:px-8 py-12 lg:grid-cols-12 lg:gap-6 lg:py-10">
          {/* crosshair lines through the target (desktop) */}
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
            <div className="xline-h absolute inset-x-0 top-[41%]" />
            <div className="xline-v absolute inset-y-0 left-[72.5%]" />
            <span className="absolute left-[72.5%] top-3 pl-2 font-mono text-[10px] tracking-[0.2em] text-cyan-300/55">81.3789 W</span>
            <span className="absolute right-4 top-[41%] -translate-y-full pb-1 font-mono text-[10px] tracking-[0.2em] text-cyan-300/55">28.5384 N</span>
          </div>

          {/* ---- identity ---- */}
          <div className="fade-up relative z-10 lg:col-span-7">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tracking-[0.22em]">
              <span className="flex items-center gap-2 text-rose-400">
                <span aria-hidden className="hud-blink h-1.5 w-1.5 rounded-full bg-rose-500" />
                PROFILE OF INTEREST
              </span>
              <span className="text-white/55">FILE GO-2026</span>
              <span className="text-white/55">CLASS: DEFENSIVE</span>
            </p>

            <h1 className="mt-5 font-display font-bold uppercase leading-[0.82] tracking-[0.005em]">
              <span className="block text-[clamp(72px,13vw,188px)] text-white">Grecia</span>
              <span className="name-outline block text-[clamp(72px,13vw,188px)]">Ocando</span>
            </h1>

            <p className="mt-6 text-lg md:text-[22px] text-white/85">
              <span className="block sm:inline">Computer Science Graduate</span>
              <span aria-hidden className="hidden sm:inline mx-3 text-cyan-300/40">|</span>
              <span className="block sm:inline text-cyan-200">Defensive Cybersecurity</span>
            </p>

            <dl className="mt-8 grid max-w-2xl gap-x-8 border-t border-cyan-300/[0.12] pt-5 font-mono text-[12px] sm:grid-cols-2">
              {DATA.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-white/[0.05] py-2 sm:block sm:border-0 sm:py-1.5">
                  <dt className="uppercase tracking-[0.16em] text-white/55">{k}</dt>
                  <dd className="text-white/85 sm:mt-0.5">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-9 flex flex-wrap items-center gap-3 font-mono text-[12px] tracking-[0.14em]">
              <FileLink to="/cases" className="btn-ops btn-ops-primary">
                OPEN CASE FILES →
              </FileLink>
              <a href={RESUME} target="_blank" rel="noreferrer" className="btn-ops">
                DOWNLOAD RESUME
              </a>
              <FileLink to="/contact" className="px-2 py-3 text-cyan-300 hover:text-cyan-100">
                SECURE CHANNEL ↗
              </FileLink>
            </div>
          </div>

          {/* ---- target ---- */}
          <div className="fade-in relative z-10 mx-auto w-full max-w-[360px] lg:col-span-5 lg:max-w-[430px] lg:justify-self-end">
            {/* network globe behind the subject (desktop only) */}
            {globe && (
              <div aria-hidden className="pointer-events-none absolute -inset-[38%] opacity-60">
                <Suspense fallback={null}>
                  <NetworkGlobe onThreat={setThreat} />
                </Suspense>
              </div>
            )}

            <div className="relative brackets border border-cyan-300/25 bg-[#03070d]/60 p-2.5 backdrop-blur-[2px]">
              <div className="flex items-center justify-between px-1 pb-2 font-mono text-[10px] tracking-[0.2em] text-white/55">
                <span>
                  CAM 04 · <span className="text-cyan-300/90">LIVE</span>
                </span>
                <span>{COORDS}</span>
              </div>
              <div className="duotone reveal relative aspect-[4/5] overflow-hidden">
                <img
                  src="/graduation.jpg"
                  alt="Grecia Ocando at her University of Florida graduation"
                  width={960}
                  height={1200}
                  fetchPriority="high"
                  className="h-full w-full object-cover object-[50%_30%]"
                />
                <div aria-hidden className="boot-scan absolute inset-0 z-[1]" />
                {/* face target box */}
                <span
                  aria-hidden
                  className="absolute z-[2] border transition-all duration-700 ease-out"
                  style={
                    locked
                      ? { left: "33%", top: "12%", width: "36%", height: "30%", borderColor: "rgba(251,113,133,0.9)" }
                      : { left: "6%", top: "5%", width: "88%", height: "88%", borderColor: "rgba(103,232,249,0.45)" }
                  }
                >
                  {locked && (
                    <span className="absolute -top-5 left-0 whitespace-nowrap bg-rose-500/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-white">
                      MATCH · GO-2026
                    </span>
                  )}
                </span>
                <span aria-hidden suppressHydrationWarning className="absolute bottom-2 left-2 z-[2] font-mono text-[9px] tracking-[0.2em] text-white/70">
                  REC ● {new Date().getFullYear()}
                </span>
              </div>
              <div className="flex items-center justify-between px-1 pt-2 font-mono text-[10px] tracking-[0.2em]">
                <PhaseLabel phase={phase} />
                {threat && threat.phase !== "clear" ? (
                  threat.phase === "detected" ? (
                    <span className="text-rose-400/90">THREAT · NODE {String(threat.node).padStart(2, "0")}</span>
                  ) : (
                    <span className="text-emerald-300/90">CONTAINED · NODE {String(threat.node).padStart(2, "0")}</span>
                  )
                ) : (
                  <span className="text-white/50">ORLANDO, FL</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FILE INDEX ================= */}
      <section aria-labelledby="files-title" className="relative mx-auto max-w-[1400px] px-5 sm:px-8 pb-20">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id="files-title" className="font-mono text-[11px] font-normal tracking-[0.22em] text-white/60">
            ACCESS FILES <span className="text-white/55">// {FILES.length} RECORDS</span>
          </h2>
          <span className="hidden font-mono text-[11px] tracking-[0.22em] text-white/55 sm:inline">SELECT A FILE TO OPEN</span>
        </div>
        <div aria-hidden className="ops-rule mb-6" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FILES.map((f) => (
            <li key={f.path}>
              <FileLink to={f.path} className="file-tab group relative block h-full overflow-hidden border border-cyan-300/[0.12] bg-[#050c15]/80 p-5 md:p-6">
                <div className="flex items-start justify-between font-mono text-[11px] tracking-[0.2em]">
                  <span className="text-cyan-300/80">FILE {f.code}</span>
                  <span className="text-white/55">{f.meta.toUpperCase()}</span>
                </div>
                <h3 className="mt-4 font-display text-[40px] md:text-[46px] font-semibold uppercase leading-none text-white transition-colors group-hover:text-cyan-200">
                  {f.name}
                </h3>
                <p className="mt-1 text-sm text-white/55">{f.plain}</p>
                <p className="mt-4 text-[15px] text-white/70">{f.blurb}</p>
                <p className="mt-5 font-mono text-[11px] tracking-[0.2em] text-cyan-300/80">
                  ACCESS <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </p>
              </FileLink>
            </li>
          ))}
        </ul>
      </section>

      {/* ================= INTEL TICKER ================= */}
      <div className="marquee group relative overflow-hidden border-y border-cyan-300/[0.1] bg-[#040a12]/90 py-3" aria-label={TICKER.join(". ")}>
        <div className="marquee-track flex w-max group-hover:[animation-play-state:paused]">
          {[0, 1].map((k) => (
            <ul key={k} aria-hidden={k === 1 || undefined} className="flex shrink-0 items-center font-mono text-[12px] tracking-[0.18em]">
              {TICKER.map((t, i) => (
                <li key={t} className="flex items-center whitespace-nowrap">
                  <span className={`px-6 ${i === 0 ? "text-rose-400" : "text-white/60"}`}>{i === 0 ? `● ${t}` : t}</span>
                  <span aria-hidden className="text-cyan-300/40">///</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </>
  );
}
