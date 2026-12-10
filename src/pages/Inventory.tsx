import PageHeader, { FileNav } from "../components/layout/PageHeader";
import { SKILLS } from "../data/profile";
import { Reveal } from "../utils/Reveal";

export default function Inventory() {
  const total = SKILLS.reduce((n, g) => n + g.items.length, 0);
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
        <Reveal>
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-300/[0.1] bg-[#050c15] px-5 py-3 font-mono text-[12px]">
              <span className="text-white/65">
                <span className="text-cyan-300/80">$</span> homelab --inventory
              </span>
              <span className="text-white/50">
                {SKILLS.length} nodes · <span className="text-emerald-300/90">all online</span>
              </span>
            </div>
            <dl className="divide-y divide-cyan-300/[0.07]">
              {SKILLS.map((g, i) => (
                <div key={g.title} className="grid gap-3 p-5 md:grid-cols-[14rem_1fr] md:gap-6 md:p-6">
                  <dt>
                    <span className="flex items-center gap-2 font-mono text-[10.5px] tracking-widest text-white/50">
                      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px] shadow-emerald-400/60" />
                      NODE-{String(i + 1).padStart(2, "0")} · {g.items.length} ITEMS
                    </span>
                    <span className="mt-1 block font-display text-2xl uppercase tracking-wide text-white">{g.title}</span>
                  </dt>
                  <dd className="flex flex-wrap content-start gap-1.5">
                    {g.items.map((s) => (
                      <span key={s} className={`tag ${g.accent ? "tag-accent" : ""}`}>
                        {s}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
      <FileNav path="/inventory" />
    </>
  );
}
