import { useEffect, useRef, useState } from "react";

/**
 * "Profile of interest" card for the About section: the graduation photo in a
 * scan frame, plus dossier fields. Every field is real portfolio information.
 */
const FIELDS: [string, React.ReactNode][] = [
  ["Name", "Ocando, Grecia"],
  ["Alias", "gocando"],
  ["Base", "Orlando, FL"],
  ["Assignment", "Technology Associate · Osceola Tech Library"],
  ["Education", "B.S. Computer Science · University of Florida · Cum Laude ’26"],
  ["Specialty", "Defensive Cybersecurity"],
  ["Certs", "CompTIA Security+ (in progress)"],
  ["Languages", "English · Spanish · French"],
  ["Status", <span className="text-emerald-300">● Open to SOC roles</span>],
  ["Threat level", <span className="text-white/70">None (friendly)</span>],
];

export default function SubjectDossier() {
  const ref = useRef<HTMLDivElement>(null);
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
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="card overflow-hidden">
      {/* header strip */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5 font-mono text-[10.5px] tracking-widest">
        <span className="text-white/55">
          SUBJECT DOSSIER · <span className="text-cyan-300/85">FILE GO-2026</span>
        </span>
        <span className="text-emerald-300/85">● ACTIVE</span>
      </div>

      {/* photo in a scan frame */}
      <div className="relative p-3">
        <div className={`dossier-photo relative overflow-hidden rounded-lg ${scanned ? "is-scanned" : ""}`}>
          <img
            src="/graduation.jpg"
            alt="Grecia Ocando at her University of Florida graduation"
            loading="lazy"
            decoding="async"
            width={960}
            height={1200}
            className="w-full aspect-[4/5] object-cover"
          />
          <div aria-hidden className="dossier-sweep absolute inset-x-0 h-16" />
          {["left-2 top-2 border-l-2 border-t-2", "right-2 top-2 border-r-2 border-t-2", "left-2 bottom-2 border-l-2 border-b-2", "right-2 bottom-2 border-r-2 border-b-2"].map(
            (c) => (
              <span key={c} aria-hidden className={`absolute h-6 w-6 border-cyan-300/80 ${c}`} />
            )
          )}
          <span
            aria-hidden
            className="dossier-stamp absolute bottom-5 right-5 rounded border-2 border-emerald-400/80 bg-black/40 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.2em] text-emerald-300 backdrop-blur-sm"
          >
            ID VERIFIED
          </span>
          <span aria-hidden className="absolute left-4 top-4 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[10px] tracking-widest text-cyan-200 backdrop-blur-sm">
            MATCH · GO-2026
          </span>
        </div>
      </div>

      {/* fields */}
      <dl className="divide-y divide-white/[0.05] border-t border-white/[0.06] font-mono text-[12px]">
        {FIELDS.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-2">
            <dt className="uppercase tracking-wider text-white/55">{k}</dt>
            <dd className="text-white/85">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
