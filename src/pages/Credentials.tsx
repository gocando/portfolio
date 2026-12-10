import PageHeader, { FileNav } from "../components/layout/PageHeader";
import { COURSEWORK_OTHER, COURSEWORK_SECURITY } from "../data/profile";
import { Reveal } from "../utils/Reveal";

export default function Credentials() {
  return (
    <>
      <PageHeader
        code="05"
        name="Credentials"
        plain="Education"
        meta={[
          ["DEGREE", "B.S. COMPUTER SCIENCE"],
          ["HONORS", "CUM LAUDE"],
          ["GPA", "3.5 / 4.0"],
          ["IN PROGRESS", "SECURITY+ · M.S. APP"],
        ]}
      />
      <div className="mx-auto grid max-w-6xl items-start gap-5 px-5 sm:px-8 lg:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <article className="card relative brackets p-6 md:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.2em]">
              <span className="text-white/55">
                RECORD · <span className="text-cyan-300/90">EDU-01</span>
              </span>
              <span className="text-emerald-300/90">✓ VERIFIED · COMPLETED MAY 2026</span>
            </div>
            <h2 className="font-display text-4xl font-semibold uppercase text-white md:text-5xl">University of Florida</h2>
            <p className="mt-2 text-white/80">Bachelor of Science in Computer Science, Cybersecurity Specialization</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="tag tag-accent">Cum Laude</span>
              <span className="tag">GPA 3.5 / 4.0</span>
              <span className="tag">Gainesville, FL</span>
            </div>

            <h3 className="label mt-8 mb-3">Relevant coursework</h3>
            <div className="flex flex-wrap gap-1.5">
              {COURSEWORK_SECURITY.map((c) => (
                <span key={c} className="tag tag-accent">
                  {c}
                </span>
              ))}
              {COURSEWORK_OTHER.map((c) => (
                <span key={c} className="tag">
                  {c}
                </span>
              ))}
            </div>
          </article>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="grid gap-5">
          <article className="card p-6 md:p-7">
            <div className="mb-4 font-mono text-[10.5px] tracking-[0.2em] text-white/55">
              RECORD · <span className="text-cyan-300/90">CERT-01</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-3xl font-semibold uppercase text-white">CompTIA Security+</h2>
              <span className="tag tag-accent shrink-0">In progress</span>
            </div>
            <p className="mt-2 text-sm text-white/60">Currently preparing for the CompTIA Security+ certification exam.</p>
          </article>

          <article className="card p-6 md:p-7">
            <div className="mb-4 flex items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.2em]">
              <span className="text-white/55">
                RECORD · <span className="text-cyan-300/90">EDU-02</span>
              </span>
              <span className="flex items-center gap-2 text-amber-300/90">
                <span aria-hidden className="hud-blink h-1.5 w-1.5 rounded-full bg-amber-300" />
                PENDING
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-3xl font-semibold uppercase text-white">Master's in Cybersecurity</h2>
              <span className="tag tag-accent shrink-0">In progress</span>
            </div>
            <p className="mt-2 text-sm text-white/60">Application submitted.</p>
          </article>
          </div>
        </Reveal>
      </div>
      <FileNav path="/credentials" />
    </>
  );
}
