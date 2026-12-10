import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "../data/projects";
import { lockScroll, unlockScroll } from "../lib/motion";

const Tag: React.FC<React.PropsWithChildren> = ({ children }) => <span className="tag">{children}</span>;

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

function TerminalCover({ t, large = false }: { t: NonNullable<Project["terminal"]>; large?: boolean }) {
  return (
    <div className="h-full w-full bg-[#07090c] flex flex-col" aria-label={`${t.title} summary`}>
      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/[0.06]">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="ml-2 font-mono text-[11px] text-white/55">{t.title}</span>
      </div>
      <div
        className={`flex-1 grid content-center gap-1.5 px-4 font-mono leading-snug ${
          large ? "py-5 text-[13px]" : "py-3 text-[12px]"
        }`}
      >
        {t.lines.map(([k, v]) => (
          <div key={k} className="flex gap-2.5 min-w-0">
            <span className="text-emerald-400/80 shrink-0">❯</span>
            <span className="text-cyan-300/90 shrink-0 w-16">{k}</span>
            <span className={`text-white/60 ${large ? "" : "truncate"}`}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Details pop-up ---------- */
function ProjectModal({ p, caseId, onClose }: { p: Project; caseId: string; onClose: () => void }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const cover = p.shots?.[0];

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lockScroll();
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // keep keyboard focus inside the dialog
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      unlockScroll();
      prevFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        data-lenis-prevent
        aria-labelledby={titleId}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
        className="relative w-full sm:max-w-3xl max-h-[92svh] sm:max-h-[88vh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-2xl border border-white/[0.09] bg-[#0c1015] shadow-2xl shadow-black/60"
      >
        {/* zero-height sticky bar keeps the close button visible while scrolling */}
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="mt-3 mr-3 grid h-9 w-9 place-items-center rounded-full border border-white/[0.14] bg-[#0c1015]/85 text-white/75 backdrop-blur transition-colors hover:border-cyan-400/50 hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-4 border-b border-white/[0.06] px-5 py-3 pr-16 font-mono text-[10.5px] tracking-widest">
          <span className="text-white/55">
            CASE FILE · <span className="text-cyan-300/85">{caseId}</span>
          </span>
          <span className="text-emerald-300/85">STATUS: CLOSED</span>
        </div>

        {/* Cover */}
        <div className="border-b border-white/[0.06] bg-black/40">
          {cover ? (
            <img src={cover.src} alt={cover.alt} className="w-full max-h-[340px] object-cover object-top" />
          ) : p.terminal ? (
            <TerminalCover t={p.terminal} large />
          ) : null}
        </div>

        <div className="p-6 md:p-8">
          <p className="font-mono text-xs text-cyan-300/80">{p.subtitle}</p>
          <h3 id={titleId} className="mt-1.5 text-2xl md:text-[28px] font-semibold leading-snug">
            {p.title}
          </h3>
          {p.meta && <p className="mt-1 text-sm text-white/50">{p.meta}</p>}
          {p.context && <p className="mt-0.5 text-sm text-white/40">{p.context}</p>}
          <p className="mt-4 text-[15px] md:text-base text-white/75 leading-relaxed">{p.summary}</p>

          <div className="mt-7 space-y-7">
            {p.contributions && (
              <section>
                <Label>My contributions</Label>
                <Bullets items={p.contributions} />
              </section>
            )}

            {p.groups && (
              <div className="grid gap-7">
                {p.groups.map((g) => (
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
              </div>
            )}

            {p.bullets && p.bullets.length > 0 && (
              <section>
                {p.bulletsTitle && <Label>{p.bulletsTitle}</Label>}
                <Bullets items={p.bullets} />
              </section>
            )}

            {p.shots && p.shots.some((s) => s.caption) && (
              <section>
                <Label>Screenshots</Label>
                <div className="grid gap-5">
                  {p.shots.map((s) => (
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
                      {s.caption && (
                        <figcaption className="mt-2 font-mono text-[11px] text-white/45">{s.caption}</figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            <section>
              <Label>Tools &amp; technologies</Label>
              <div className="flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
            </section>

            {p.links.length > 0 && (
              <div className="flex flex-wrap gap-3 border-t border-white/[0.06] pt-6">
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn btn-secondary text-sm">
                    {l.label} ↗
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}

/* ---------- Card ---------- */
export default function ProjectCard({ p, caseNo }: { p: Project; caseNo: number }) {
  const caseId = `CASE-${String(caseNo).padStart(2, "0")}`;
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const cover = p.shots?.[0];
  const visibleTags = p.stack.slice(0, 5);
  const moreTags = p.stack.length - visibleTags.length;

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      {/* Cover */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        tabIndex={-1}
        aria-hidden
        className="relative h-48 sm:h-52 overflow-hidden border-b border-white/[0.06] bg-black/40 text-left cursor-pointer"
      >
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
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="font-mono text-xs text-cyan-300/80">
          <span className="text-white/55">{caseId} ·</span> {p.subtitle}
        </p>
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
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            className="btn btn-ghost text-sm"
          >
            Open case file
            <span aria-hidden>→</span>
          </button>
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn btn-link text-sm">
              {l.label} ↗
            </a>
          ))}
        </div>
      </div>

      <AnimatePresence>{open && <ProjectModal p={p} caseId={caseId} onClose={close} />}</AnimatePresence>
    </article>
  );
}
