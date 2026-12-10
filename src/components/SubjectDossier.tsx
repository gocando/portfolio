import { useEffect, useRef, useState } from "react";

/**
 * The full subject file for the Dossier page: a large scanned photo, dossier
 * fields, and analyst notes (professional goals + focus areas).
 * Every field is real portfolio information.
 */
const FIELDS: [string, React.ReactNode][] = [
  ["Alias", "gocando"],
  ["Base", "Orlando, FL"],
  ["Assignment", "Technology Associate · Osceola Tech Library"],
  ["Education", "B.S. Computer Science, Cybersecurity Specialization · University of Florida · Cum Laude · GPA 3.5 · May 2026"],
  ["Specialty", "Defensive security · Threat detection · Incident response · Digital forensics"],
  ["Field work", "Penetration testing · Network security · Vulnerability assessments · SIEM analysis (Splunk) · Log analysis"],
  ["Background", "Full-stack & systems development: React, Django, Node, C++ · role-based access control"],
  ["Certs", "CompTIA Security+ (in progress)"],
  ["Languages", "English · Spanish · French"],
  ["Status", <span className="text-emerald-300">● Open to SOC roles</span>],
  ["Threat level", <span className="text-white/75">None (friendly)</span>],
];

const FOCUS = ["Defensive Security", "SOC Analysis", "Threat Detection", "Incident Response", "Digital Forensics"];

export default function SubjectDossier() {
  const ref = useRef<HTMLElement>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setScanned(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <article ref={ref} className="card brackets relative overflow-hidden" aria-label="Subject dossier">
      {/* header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-300/[0.1] bg-[#050c15] px-5 py-3 font-mono text-[11px] tracking-[0.2em]">
        <span className="text-white/60">
          SUBJECT DOSSIER · <span className="text-cyan-300/90">FILE GO-2026</span>
        </span>
        <span className="flex items-center gap-5">
          <span className="hidden text-white/55 sm:inline">CLASS: DEFENSIVE</span>
          <span className="text-emerald-300/90">● ACTIVE</span>
        </span>
      </div>

      <div className="grid gap-8 p-5 md:grid-cols-[minmax(0,380px)_1fr] md:gap-10 md:p-8">
        {/* photo in a scan frame */}
        <div>
          <div className={`dossier-photo relative overflow-hidden ${scanned ? "is-scanned" : ""}`}>
            <img
              src="/graduation.jpg"
              alt="Grecia Ocando at her University of Florida graduation"
              decoding="async"
              width={960}
              height={1200}
              className="aspect-[4/5] w-full object-cover"
            />
            <div aria-hidden className="dossier-sweep absolute inset-x-0 h-16" />
            {["left-2 top-2 border-l-2 border-t-2", "right-2 top-2 border-r-2 border-t-2", "left-2 bottom-2 border-l-2 border-b-2", "right-2 bottom-2 border-r-2 border-b-2"].map((c) => (
              <span key={c} aria-hidden className={`absolute h-7 w-7 border-cyan-300/80 ${c}`} />
            ))}
            <span aria-hidden className="absolute left-4 top-4 bg-black/65 px-1.5 py-0.5 font-mono text-[10px] tracking-widest text-cyan-200 backdrop-blur-sm">
              MATCH · GO-2026
            </span>
            <span
              aria-hidden
              className="dossier-stamp absolute bottom-6 right-5 rounded border-2 border-emerald-400/80 bg-black/45 px-3 py-1 font-mono text-[12px] font-semibold tracking-[0.22em] text-emerald-300 backdrop-blur-sm"
            >
              ID VERIFIED
            </span>
          </div>
          <p className="mt-2 flex justify-between font-mono text-[10px] tracking-[0.2em] text-white/55">
            <span>CAPTURED · UF GRADUATION</span>
            <span>2026</span>
          </p>
        </div>

        {/* identity + fields */}
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-[0.22em] text-rose-400">● PROFILE OF INTEREST</p>
          <h2 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.9] text-white md:text-7xl">
            Ocando, <span className="name-outline">Grecia</span>
          </h2>
          <dl className="mt-6 divide-y divide-cyan-300/[0.08] border-y border-cyan-300/[0.1] font-mono text-[13px] md:text-[14px]">
            {FIELDS.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
                <dt className="uppercase tracking-[0.16em] text-white/55">{k}</dt>
                <dd className="text-white/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* analyst notes */}
      <div className="border-t border-cyan-300/[0.1] bg-[#040a12]/70 px-5 py-6 md:px-8 md:py-8">
        <p className="mb-5 font-mono text-[11px] tracking-[0.22em] text-white/60">
          ANALYST NOTES <span className="text-white/55">// 2 ENTRIES</span>
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          <section className="border-l-2 border-cyan-300/50 pl-4">
            <h3 className="font-mono text-[11px] tracking-[0.2em] text-cyan-300/90">NOTE 01 · PROFESSIONAL GOALS</h3>
            <p className="mt-2 text-[16px] leading-relaxed text-white/80">
              Looking to start a career in defensive security, ideally as a{" "}
              <strong className="font-medium text-white">SOC analyst</strong>, working on threat detection and incident
              response, while pursuing a{" "}
              <strong className="font-medium text-white">master's degree in Cybersecurity</strong> (application submitted).
            </p>
          </section>
          <section className="border-l-2 border-emerald-400/50 pl-4">
            <h3 className="font-mono text-[11px] tracking-[0.2em] text-emerald-300/90">NOTE 02 · FOCUS AREAS</h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {FOCUS.map((s) => (
                <span key={s} className="tag tag-accent">
                  {s}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
