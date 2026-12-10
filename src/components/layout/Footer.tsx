import { COORDS } from "../../data/profile";

export default function Footer() {
  return (
    <footer className="relative border-t border-cyan-300/[0.08] bg-[#03070d]/70">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-3 px-6 py-6 font-mono text-[11px] tracking-[0.12em] text-white/55 md:flex-row">
        <p suppressHydrationWarning>© {new Date().getFullYear()} GRECIA OCANDO</p>
        <p className="hidden md:block text-white/55">{COORDS}</p>
        <p className="flex items-center gap-5">
          <span>DESIGNED &amp; DEVELOPED BY ME.</span>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("replay-boot"))}
            className="text-cyan-300/80 transition-colors hover:text-cyan-200"
          >
            ↻ REPLAY INTRO
          </button>
        </p>
      </div>
    </footer>
  );
}
