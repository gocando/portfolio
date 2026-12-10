import { FileLink } from "../../lib/transition";
import { usePageTitle } from "../../lib/transitionContext";
import { FILES } from "../../data/profile";
import DecryptText from "../DecryptText";

/** Cinematic page header shared by every file page. */
export default function PageHeader({
  code,
  name,
  plain,
  meta,
  intro,
  crumb,
  title,
}: {
  code: string;
  name: string;
  plain: string;
  meta?: [string, string][];
  intro?: string;
  crumb?: { label: string; to: string };
  title?: string;
}) {
  usePageTitle(title ?? `${name} · ${plain}`);
  return (
    <header className="relative mx-auto max-w-6xl px-5 sm:px-8 pt-14 md:pt-20 pb-10 md:pb-12">
      <p className="font-mono text-[11px] tracking-[0.18em] text-white/50">
        <FileLink to="/" className="hover:text-cyan-200">
          GO-2026
        </FileLink>
        <span className="mx-2 text-white/30">/</span>
        {crumb ? (
          <>
            <FileLink to={crumb.to} className="hover:text-cyan-200">
              {crumb.label}
            </FileLink>
            <span className="mx-2 text-white/30">/</span>
          </>
        ) : (
          <>
            FILES<span className="mx-2 text-white/30">/</span>
          </>
        )}
        <span className="text-cyan-300/90">
          {code} · {name.toUpperCase()}
        </span>
      </p>

      <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-[clamp(44px,12vw,96px)] font-semibold uppercase leading-[0.9] tracking-[0.01em] text-white [overflow-wrap:anywhere]">
            <DecryptText text={name} mono={false} />
          </h1>
          <p className="mt-3 font-mono text-[12px] tracking-[0.16em] text-white/55">
            FILE {code} <span className="text-white/30">//</span> <span className="text-cyan-200/90">{plain.toUpperCase()}</span>
          </p>
        </div>
        {meta && (
          <dl className="grid grid-cols-2 gap-x-8 gap-y-2 font-mono text-[11px] tracking-[0.12em] md:text-right">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="text-white/55">{k}</dt>
                <dd className="text-white/85">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div aria-hidden className="ops-rule mt-8" />
      {intro && <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-white/65">{intro}</p>}
    </header>
  );
}

/** Previous / next file + return to profile, at the bottom of each page. */
export function FileNav({ path }: { path: string }) {
  const i = FILES.findIndex((f) => f.path === path);
  const prev = i > 0 ? FILES[i - 1] : null;
  const next = i >= 0 && i < FILES.length - 1 ? FILES[i + 1] : null;
  return (
    <nav aria-label="More files" className="mx-auto mt-20 max-w-6xl px-5 sm:px-8 pb-16">
      <div aria-hidden className="ops-rule mb-6" />
      <div className="grid gap-3 sm:grid-cols-3 font-mono text-[11px] tracking-[0.14em]">
        <div>
          {prev && (
            <FileLink to={prev.path} className="group block rounded border border-white/[0.07] px-4 py-3 hover:border-cyan-300/40">
              <span className="text-white/55">← PREVIOUS FILE</span>
              <span className="mt-1 block font-display text-xl uppercase tracking-normal text-white group-hover:text-cyan-200">
                {prev.code} {prev.name}
              </span>
            </FileLink>
          )}
        </div>
        <FileLink to="/" className="group block rounded border border-white/[0.07] px-4 py-3 text-center hover:border-cyan-300/40">
          <span className="text-white/55">RETURN TO</span>
          <span className="mt-1 block font-display text-xl uppercase tracking-normal text-white group-hover:text-cyan-200">Profile</span>
        </FileLink>
        <div>
          {next && (
            <FileLink to={next.path} className="group block rounded border border-white/[0.07] px-4 py-3 text-right hover:border-cyan-300/40">
              <span className="text-white/55">NEXT FILE →</span>
              <span className="mt-1 block font-display text-xl uppercase tracking-normal text-white group-hover:text-cyan-200">
                {next.code} {next.name}
              </span>
            </FileLink>
          )}
        </div>
      </div>
    </nav>
  );
}
