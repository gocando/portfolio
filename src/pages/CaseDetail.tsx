import { useParams } from "react-router";
import PageHeader from "../components/layout/PageHeader";
import { TerminalCover } from "../components/ProjectCard";
import { caseId, PROJECTS } from "../data/projects";
import { FileLink } from "../lib/transition";
import { Reveal } from "../utils/Reveal";
import NotFound from "./NotFound";

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5 text-[16px] leading-relaxed text-white/75">
      {items.map((b) => (
        <li key={b} className="flex gap-3">
          <span aria-hidden className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-cyan-400/80" />
          <span>{b}</span>
        </li>
      ))}
    </ul>
  );
}

export default function CaseDetail() {
  const { key } = useParams();
  const i = PROJECTS.findIndex((p) => p.key === key);
  if (i < 0) return <NotFound />;
  const p = PROJECTS[i];
  const id = caseId(i + 1);
  const prev = i > 0 ? PROJECTS[i - 1] : null;
  const next = i < PROJECTS.length - 1 ? PROJECTS[i + 1] : null;
  const cover = p.shots?.[0];

  return (
    <>
      <PageHeader
        code={id.replace("CASE-", "")}
        name={p.title}
        plain={p.subtitle}
        crumb={{ label: "PROJECTS", to: "/projects" }}
        title={`${p.title} · Projects`}
        meta={[
          ["CASE", id],
          ["STATUS", "CLOSED"],
          ["TYPE", p.categories.map((c) => (c === "cyber" ? "SECURITY" : "SOFTWARE")).join(" + ")],
          ["TOOLS", String(p.stack.length)],
        ]}
      />

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* cover */}
        <Reveal>
          <div className="relative brackets mb-10 overflow-hidden border border-cyan-300/[0.15] bg-black/40">
            {cover ? (
              <a href={cover.src} target="_blank" rel="noreferrer" title="Open full-size screenshot">
                <img src={cover.src} alt={cover.alt} className="max-h-[520px] w-full object-cover object-top" />
              </a>
            ) : p.terminal ? (
              <TerminalCover t={p.terminal} large />
            ) : null}
            {cover?.caption && (
              <p className="border-t border-cyan-300/[0.08] px-4 py-2 font-mono text-[11px] text-white/55">{cover.caption}</p>
            )}
          </div>
        </Reveal>

        <div className="grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-14">
          {/* report */}
          <article className="space-y-10">
            <section>
              <h2 className="label mb-3">Summary</h2>
              <p className="text-[18px] leading-relaxed text-white/80">{p.summary}</p>
            </section>

            {p.contributions && (
              <section>
                <h2 className="label mb-3">My contributions</h2>
                <Bullets items={p.contributions} />
              </section>
            )}

            {p.groups?.map((g) => (
              <section key={g.title}>
                <h2 className="label mb-3">{g.title}</h2>
                <Bullets items={g.bullets} />
                {g.stack && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {g.stack.map((s) => (
                      <span key={s} className="tag">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </section>
            ))}

            {p.bullets && p.bullets.length > 0 && (
              <section>
                <h2 className="label mb-3">{p.bulletsTitle ?? "Highlights"}</h2>
                <Bullets items={p.bullets} />
              </section>
            )}

            {p.shots && p.shots.length > 1 && (
              <section>
                <h2 className="label mb-3">Evidence</h2>
                <div className="grid gap-5">
                  {p.shots.slice(1).map((s) => (
                    <figure key={s.src} className="border border-cyan-300/[0.12]">
                      <a href={s.src} target="_blank" rel="noreferrer" title="Open full-size screenshot">
                        <img src={s.src} alt={s.alt} loading="lazy" decoding="async" className="w-full" />
                      </a>
                      {s.caption && <figcaption className="border-t border-cyan-300/[0.08] px-4 py-2 font-mono text-[11px] text-white/55">{s.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
            <div className="card p-5 font-mono text-[12px]">
              <p className="mb-3 tracking-[0.2em] text-white/55">CASE DETAILS</p>
              <dl className="space-y-2.5">
                <div>
                  <dt className="tracking-[0.14em] text-white/55">FILE</dt>
                  <dd className="text-cyan-200">{id}</dd>
                </div>
                {p.meta && (
                  <div>
                    <dt className="tracking-[0.14em] text-white/55">LOCATION</dt>
                    <dd className="text-white/85">{p.meta}</dd>
                  </div>
                )}
                {p.context && (
                  <div>
                    <dt className="tracking-[0.14em] text-white/55">CONTEXT</dt>
                    <dd className="text-white/85">{p.context}</dd>
                  </div>
                )}
                <div>
                  <dt className="tracking-[0.14em] text-white/55">DISCIPLINE</dt>
                  <dd className="text-white/85">{p.subtitle}</dd>
                </div>
              </dl>
            </div>
            <div className="card p-5">
              <p className="mb-3 font-mono text-[12px] tracking-[0.2em] text-white/55">TOOLS &amp; TECHNOLOGIES</p>
              <div className="flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <span key={s} className="tag">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            {p.links.length > 0 && (
              <div className="flex flex-col gap-2 font-mono text-[12px] tracking-[0.14em]">
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn-ops justify-between">
                    {l.label.toUpperCase()} <span>↗</span>
                  </a>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* case navigation */}
      <nav aria-label="More cases" className="mx-auto mt-20 max-w-6xl px-5 pb-16 sm:px-8">
        <div aria-hidden className="ops-rule mb-6" />
        <div className="grid gap-3 font-mono text-[11px] tracking-[0.14em] sm:grid-cols-3">
          <div>
            {prev && (
              <FileLink to={`/projects/${prev.key}`} className="group block border border-white/[0.07] px-4 py-3 hover:border-cyan-300/40">
                <span className="text-white/50">← {caseId(i)}</span>
                <span className="mt-1 block font-display text-xl uppercase tracking-normal text-white group-hover:text-cyan-200">{prev.title}</span>
              </FileLink>
            )}
          </div>
          <FileLink to="/projects" className="group block border border-white/[0.07] px-4 py-3 text-center hover:border-cyan-300/40">
            <span className="text-white/50">RETURN TO</span>
            <span className="mt-1 block font-display text-xl uppercase tracking-normal text-white group-hover:text-cyan-200">All projects</span>
          </FileLink>
          <div>
            {next && (
              <FileLink to={`/projects/${next.key}`} className="group block border border-white/[0.07] px-4 py-3 text-right hover:border-cyan-300/40">
                <span className="text-white/50">{caseId(i + 2)} →</span>
                <span className="mt-1 block font-display text-xl uppercase tracking-normal text-white group-hover:text-cyan-200">{next.title}</span>
              </FileLink>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
