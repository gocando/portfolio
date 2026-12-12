import { caseId, type Project } from "../data/projects";
import { FileLink } from "../lib/transition";


export function TerminalCover({ t, large = false }: { t: NonNullable<Project["terminal"]>; large?: boolean }) {
  return (
    <div className="flex h-full w-full flex-col bg-[#02060b]" aria-label={`${t.title} summary`}>
      <div className={`items-center gap-1.5 border-b border-cyan-300/[0.08] px-4 py-2.5 ${large ? "flex" : "hidden"}`}>
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="ml-2 font-mono text-[11px] text-white/55">{t.title}</span>
      </div>
      <div className={`grid flex-1 content-center gap-1.5 px-4 font-mono leading-snug ${large ? "py-6 text-[13px] md:text-sm" : "pb-3 pt-10 text-[12px]"}`}>
        {t.lines.map(([k, v]) => (
          <div key={k} className="flex min-w-0 gap-2.5">
            <span className="shrink-0 text-emerald-400/80">❯</span>
            <span className="w-16 shrink-0 text-cyan-300/90">{k}</span>
            <span className={`text-white/65 ${large ? "" : "truncate"}`}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Case card in the grid; opens the case's own page. */
export default function CaseCard({ p, caseNo }: { p: Project; caseNo: number }) {
  const cover = p.shots?.[0];
  const tags = p.stack.slice(0, 5);
  const more = p.stack.length - tags.length;

  return (
    <FileLink
      to={`/projects/${p.key}`}
      className="file-tab group relative flex h-full flex-col overflow-hidden border border-cyan-300/[0.12] bg-[#050c15]/85"
    >
      <div className="relative h-48 overflow-hidden border-b border-cyan-300/[0.08] bg-black/40 sm:h-52">
        {cover ? (
          <img
            src={cover.src}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : p.terminal ? (
          <TerminalCover t={p.terminal} />
        ) : null}
        <span className="absolute left-3 top-3 bg-[#02060b]/85 px-2 py-1 font-mono text-[10px] tracking-[0.2em] text-cyan-200 backdrop-blur-sm">
          {caseId(caseNo)}
        </span>
        <span className="absolute right-3 top-3 bg-[#02060b]/85 px-2 py-1 font-mono text-[10px] tracking-[0.2em] text-emerald-300/90 backdrop-blur-sm">
          CLOSED
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="font-mono text-xs text-cyan-300/80">{p.subtitle}</p>
        <h3 className="mt-1.5 font-display text-[30px] font-semibold uppercase leading-[0.95] text-white transition-colors group-hover:text-cyan-200">
          {p.title}
        </h3>
        {p.meta && <p className="mt-1.5 text-sm text-white/50">{p.meta}</p>}
        <p className="mt-3 text-[15px] leading-relaxed text-white/70">{p.summary}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((s) => (
            <span key={s} className="tag">
              {s}
            </span>
          ))}
          {more > 0 && <span className="tag text-white/50">+{more}</span>}
        </div>
        <p className="mt-auto pt-5 font-mono text-[11px] tracking-[0.2em] text-cyan-300/85">
          VIEW PROJECT <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
        </p>
      </div>
    </FileLink>
  );
}
