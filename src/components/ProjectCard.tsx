import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "../data/projects";

const Tag: React.FC<React.PropsWithChildren> = ({ children }) => (
  <span className="tag">{children}</span>
);

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-[15px] text-white/75 leading-relaxed">
      {items.map((b) => (
        <li key={b} className="flex gap-3">
          <span aria-hidden className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-cyan-400/80" />
          <span>{b}</span>
        </li>
      ))}
    </ul>
  );
}

function Label({ children }: React.PropsWithChildren) {
  return <h4 className="label mb-3">{children}</h4>;
}

function TerminalCover({ t }: { t: NonNullable<Project["terminal"]> }) {
  return (
    <div className="h-full w-full bg-[#07090c] flex flex-col" aria-label={`${t.title} summary`}>
      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/[0.06]">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="ml-2 font-mono text-[11px] text-white/35">{t.title}</span>
      </div>
      <div className="flex-1 grid content-center gap-1.5 px-4 py-3 font-mono text-[12px] leading-snug">
        {t.lines.map(([k, v]) => (
          <div key={k} className="flex gap-2.5 min-w-0">
            <span className="text-emerald-400/80 shrink-0">❯</span>
            <span className="text-cyan-300/90 shrink-0 w-16">{k}</span>
            <span className="text-white/60 truncate">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProjectCard({ p }: { p: Project }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const cover = p.shots?.[0];
  const extraShots = p.shots?.slice(1) ?? [];
  const visibleTags = p.stack.slice(0, 5);
  const moreTags = p.stack.length - visibleTags.length;

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      {/* Cover */}
      <div className="relative h-48 sm:h-52 overflow-hidden border-b border-white/[0.06] bg-black/40">
        {cover ? (
          <img
            src={cover.src}
            alt={cover.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : p.terminal ? (
          <TerminalCover t={p.terminal} />
        ) : null}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="font-mono text-xs text-cyan-300/80">{p.subtitle}</p>
        <h3 className="mt-1.5 text-xl md:text-[22px] font-semibold leading-snug">{p.title}</h3>
        {p.meta && <p className="mt-1 text-sm text-white/45">{p.meta}</p>}
        <p className="mt-3 text-[15px] text-white/70 leading-relaxed">{p.summary}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleTags.map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
          {moreTags > 0 && <span className="tag text-white/45">+{moreTags}</span>}
        </div>

        <div className="mt-auto pt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={panelId}
            className="btn btn-ghost text-sm"
          >
            {open ? "Hide details" : "View details"}
            <span aria-hidden className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
              ⌄
            </span>
          </button>
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn btn-link text-sm">
              {l.label} ↗
            </a>
          ))}
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panelId}
              key="details"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-5 space-y-6 border-t border-white/[0.06] pt-5">
                {p.contributions && (
                  <section>
                    <Label>My contributions</Label>
                    <Bullets items={p.contributions} />
                  </section>
                )}

                {p.groups?.map((g) => (
                  <section key={g.title}>
                    <Label>{g.title}</Label>
                    <Bullets items={g.bullets} />
                    {g.stack && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {g.stack.map((s) => (
                          <Tag key={s}>{s}</Tag>
                        ))}
                      </div>
                    )}
                  </section>
                ))}

                {p.bullets && p.bullets.length > 0 && (
                  <section>
                    {p.bulletsTitle && <Label>{p.bulletsTitle}</Label>}
                    <Bullets items={p.bullets} />
                  </section>
                )}

                {(cover?.caption || extraShots.length > 0) && (
                  <section>
                    <Label>Screenshots</Label>
                    <div className="grid gap-4">
                      {[...(cover?.caption ? [cover] : []), ...extraShots].map((s) => (
                        <figure key={s.src}>
                          <a href={s.src} target="_blank" rel="noreferrer" title="Open full-size screenshot">
                            <img
                              src={s.src}
                              alt={s.alt}
                              loading="lazy"
                              decoding="async"
                              className="w-full rounded-lg border border-white/[0.06]"
                            />
                          </a>
                          {s.caption && <figcaption className="mt-2 font-mono text-[11px] text-white/45">{s.caption}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  </section>
                )}

                {moreTags > 0 && (
                  <section>
                    <Label>Tools &amp; technologies</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {p.stack.map((s) => (
                        <Tag key={s}>{s}</Tag>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </article>
  );
}
