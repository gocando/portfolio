import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { FileLink } from "../../lib/transition";
import { FILES } from "../../data/profile";
import { lockScroll, unlockScroll } from "../../lib/motion";

const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums text-white/70" aria-label="Local time in Orlando" suppressHydrationWarning>
      {fmt.format(now)} <span className="text-white/55">ET</span>
    </span>
  );
}

/** Fixed top HUD: subject ID (home), file menu, status, Orlando time. */
export default function TopBar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    lockScroll();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (p: string) => pathname === p || pathname.startsWith(`${p}/`);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[70] border-b border-cyan-300/[0.09] bg-[#03070d]/80 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 font-mono text-[11px] tracking-[0.14em]">
          <FileLink to="/" className="flex items-center gap-2.5 whitespace-nowrap text-white/85 hover:text-white">
            <span aria-hidden className="hud-blink h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span>
              SUBJECT <span className="text-cyan-300">GO-2026</span>
            </span>
          </FileLink>

          <nav aria-label="Files" className="hidden lg:flex items-center gap-1">
            {FILES.map((f) => (
              <FileLink
                key={f.path}
                to={f.path}
                aria-current={isActive(f.path) ? "page" : undefined}
                className={`relative px-2.5 py-1.5 uppercase transition-colors ${
                  isActive(f.path) ? "text-cyan-200" : "text-white/55 hover:text-white"
                }`}
              >
                <span className="text-white/55">{f.code}</span> {f.name}
                {isActive(f.path) && <span aria-hidden className="absolute inset-x-2.5 -bottom-[13px] h-px bg-cyan-300" />}
              </FileLink>
            ))}
          </nav>

          <div className="flex items-center gap-4 whitespace-nowrap">
            <span className="hidden xl:inline text-emerald-300/90">● OPEN TO SOC ROLES</span>
            <span className="hidden sm:inline">
              <span className="text-white/55">ORL </span>
              <Clock />
            </span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="file-index"
              className="lg:hidden rounded border border-cyan-300/25 px-2.5 py-1 text-cyan-200 hover:border-cyan-300/60"
            >
              FILES ☰
            </button>
          </div>
        </div>
      </header>

      {/* Mobile file index */}
      {open && (
        <div id="file-index" role="dialog" aria-modal="true" aria-label="File index" className="fixed inset-0 z-[90] bg-[#03070d]/97 backdrop-blur-md lg:hidden" data-lenis-prevent>
          <div className="boot-grid absolute inset-0" aria-hidden />
          <div className="relative flex h-12 items-center justify-between px-4 font-mono text-[11px] tracking-[0.14em] border-b border-cyan-300/[0.09]">
            <span className="text-white/60">FILE INDEX</span>
            <button type="button" onClick={() => setOpen(false)} className="rounded border border-white/15 px-2.5 py-1 text-white/75" autoFocus>
              CLOSE ✕
            </button>
          </div>
          <nav aria-label="Files" className="relative px-5 py-6">
            <FileLink to="/" className="block border-b border-white/[0.06] py-4">
              <span className="font-mono text-[11px] tracking-widest text-white/55">00</span>
              <span className="ml-3 font-display text-3xl uppercase text-white">Profile</span>
            </FileLink>
            {FILES.map((f) => (
              <FileLink key={f.path} to={f.path} className="block border-b border-white/[0.06] py-4">
                <span className="font-mono text-[11px] tracking-widest text-white/55">{f.code}</span>
                <span className={`ml-3 font-display text-3xl uppercase ${isActive(f.path) ? "text-cyan-300" : "text-white"}`}>{f.name}</span>
                <span className="ml-2 text-sm text-white/50">· {f.plain}</span>
              </FileLink>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
