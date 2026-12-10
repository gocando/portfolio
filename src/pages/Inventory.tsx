import { useCallback, useState } from "react";
import PageHeader, { FileNav } from "../components/layout/PageHeader";
import EvidenceViewer from "../components/EvidenceViewer";
import { SKILLS } from "../data/profile";
import { Reveal } from "../utils/Reveal";

const PREVIEW = 6;

export default function Inventory() {
  const total = SKILLS.reduce((n, g) => n + g.items.length, 0);
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <>
      <PageHeader
        code="04"
        name="Inventory"
        plain="Skills"
        meta={[
          ["NODES", String(SKILLS.length)],
          ["ITEMS", String(total)],
          ["HEALTH", "ALL ONLINE"],
          ["SCAN", "COMPLETE"],
        ]}
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-cyan-300/[0.12] bg-[#050c15]/80 px-4 py-3 font-mono text-[12px]">
          <span className="text-white/65">
            <span className="text-cyan-300/80">$</span> homelab --inventory --lockers
          </span>
          <span className="text-white/55">
            {SKILLS.length} lockers · <span className="text-emerald-300/90">select one to open evidence</span>
          </span>
        </div>

        <Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SKILLS.map((g, i) => {
              const code = `NODE-${String(i + 1).padStart(2, "0")}`;
              const more = g.items.length - PREVIEW;
              return (
                <li key={g.title}>
                  <button
                    type="button"
                    onClick={() => setOpen(i)}
                    aria-haspopup="dialog"
                    className="file-tab group relative flex h-full w-full flex-col overflow-hidden border border-cyan-300/[0.12] bg-[#050c15]/85 p-5 text-left md:p-6"
                  >
                    <div className="flex items-center justify-between font-mono text-[10.5px] tracking-[0.2em]">
                      <span className="flex items-center gap-2 text-white/60">
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px] shadow-emerald-400/60" />
                        {code}
                      </span>
                      <span className="text-white/55">{g.items.length} ITEMS</span>
                    </div>

                    {/* locker stack: a few cards fanned behind the title */}
                    <div aria-hidden className="relative mt-5 h-14 group-hover:[--fan:14px]">
                      {[2, 1, 0].map((k) => (
                        <span
                          key={k}
                          className="absolute left-0 top-0 h-12 w-[78%] border border-cyan-300/20 bg-[#081624] transition-transform duration-500"
                          style={{ transform: `translate(calc(${k * 10}px + var(--fan, 0px) * ${k}), ${k * 4}px)`, opacity: 1 - k * 0.25 }}
                        />
                      ))}
                      <span className="absolute left-3 top-3 font-mono text-[10px] tracking-[0.2em] text-cyan-300/80">EVIDENCE</span>
                    </div>

                    <h2 className="mt-3 font-display text-[32px] font-semibold uppercase leading-[0.95] text-white transition-colors group-hover:text-cyan-200">
                      {g.title}
                    </h2>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {g.items.slice(0, PREVIEW).map((s) => (
                        <span key={s} className={`tag ${g.accent ? "tag-accent" : ""}`}>
                          {s}
                        </span>
                      ))}
                      {more > 0 && <span className="tag text-white/55">+{more}</span>}
                    </div>
                    <p className="mt-auto pt-5 font-mono text-[11px] tracking-[0.2em] text-cyan-300/85">
                      OPEN LOCKER <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>

      {open !== null && <EvidenceViewer nodes={SKILLS} index={open} onIndex={setOpen} onClose={close} />}
      <FileNav path="/inventory" />
    </>
  );
}
