import { Reveal } from "../utils/Reveal";

export type Job = {
  role: string;
  org: string;
  place: string;
  dates: string; // e.g. "September 2026 – Present"
  current?: boolean;
  compact?: boolean;
  bullets: string[];
};

const MONTHS: Record<string, string> = {
  january: "JAN",
  february: "FEB",
  march: "MAR",
  april: "APR",
  may: "MAY",
  june: "JUN",
  july: "JUL",
  august: "AUG",
  september: "SEP",
  october: "OCT",
  november: "NOV",
  december: "DEC",
};

/** "September 2026 – Present" → "SEP 2026 → PRESENT" */
function stamp(dates: string) {
  return dates
    .split(/\s*[–-]\s*/)
    .map((part) => {
      const [m, y] = part.trim().split(/\s+/);
      return y
        ? `${MONTHS[m.toLowerCase()] ?? m.toUpperCase()} ${y}`
        : part.trim().toUpperCase();
    })
    .join(" → ");
}

/** Experience as a timeline of timestamped log entries (static, no scroll effects). */
export default function IncidentLog({ jobs }: { jobs: Job[] }) {
  return (
    <div className="relative">
      {/* timeline rail */}
      <div
        aria-hidden
        className="absolute left-[7px] top-3 bottom-3 w-px bg-gradient-to-b from-emerald-400/90 via-cyan-400/70 to-cyan-400/25"
      />
      <ol className="space-y-6">
        {jobs.map((j, i) => (
          <li key={j.role} className="relative pl-9 md:pl-12">
            <span
              aria-hidden
              className={`absolute left-0 top-[26px] grid h-[15px] w-[15px] place-items-center rounded-full border bg-[#080b0f] ${
                j.current
                  ? "border-emerald-400/60 shadow-[0_0_12px_2px_rgba(52,211,153,0.45)]"
                  : "border-cyan-300/55"
              }`}
            >
              <span
                className={`h-[7px] w-[7px] rounded-full ${j.current ? "bg-emerald-400" : "bg-cyan-400"}`}
              />
            </span>
            <Reveal delay={i * 0.06}>
              <div
                className={`card card-hover ${j.compact ? "p-5" : "p-6 md:p-7"} ${j.current ? "border-emerald-400/25" : ""}`}
              >
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-wide">
                  <time
                    className={
                      j.current ? "text-emerald-300/90" : "text-cyan-300/70"
                    }
                  >
                    [{stamp(j.dates)}]
                  </time>
                  <span className="text-white/50">
                    entry {String(jobs.length - i).padStart(2, "0")}
                  </span>
                  {j.current && (
                    <span className="text-emerald-300/90">● ACTIVE</span>
                  )}
                </p>

                <h2
                  className={`mt-2 ${j.compact ? "text-lg" : "text-xl"} font-semibold flex flex-wrap items-center gap-2.5`}
                >
                  {j.role}
                  {j.current && (
                    <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 font-sans text-[11px] font-medium text-emerald-300">
                      Current
                    </span>
                  )}
                </h2>
                <p className="mt-1 text-sm text-white/50">
                  {j.org} · {j.place}
                </p>
                <ul
                  className={`${j.compact ? "mt-3 text-sm text-white/60" : "mt-4 text-[15px] text-white/70"} space-y-2 leading-relaxed`}
                >
                  {j.bullets.map((b) => (
                    <li key={b} className="flex gap-3">
                      <span
                        aria-hidden
                        className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-cyan-400/80"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}
