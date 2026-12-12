import PageHeader, { FileNav } from "../components/layout/PageHeader";
import IncidentLog from "../components/IncidentLog";
import { JOBS } from "../data/profile";

export default function FieldLog() {
  return (
    <>
      <PageHeader
        code="02"
        name="Experience"
        plain="Field Log"
        meta={[
          ["SOURCE", "CAREER.LOG"],
          ["ENTRIES", String(JOBS.length).padStart(2, "0")],
          ["ACTIVE", String(JOBS.filter((j) => j.current).length).padStart(2, "0")],
          ["SPAN", "2022 → NOW"],
        ]}
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border border-cyan-300/[0.12] bg-[#050c15]/80 px-4 py-3 font-mono text-[12px]">
          <span className="text-white/65">
            <span className="text-cyan-300/80">$</span> tail -f career.log
          </span>
          <span className="flex items-center gap-4 text-white/50">
            <span className="text-emerald-300/90">
              <span aria-hidden className="hud-blink mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 align-middle" />
              LIVE
            </span>
          </span>
        </div>
        <IncidentLog jobs={JOBS} />
      </div>
      <FileNav path="/experience" />
    </>
  );
}
