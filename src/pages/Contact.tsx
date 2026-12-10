import PageHeader, { FileNav } from "../components/layout/PageHeader";
import { CopyEmail } from "../components/ContactBits";
import { Icon } from "../components/icons";
import { COORDS, EMAIL, GITHUB, LINKEDIN, RESUME } from "../data/profile";

const UPLINKS: { code: string; label: string; handle: string; href: string; icon: React.ReactNode; external: boolean }[] = [
  { code: "01", label: "Email", handle: EMAIL, href: `mailto:${EMAIL}`, icon: Icon.mail, external: false },
  { code: "02", label: "LinkedIn", handle: "linkedin.com/in/greciaocando", href: LINKEDIN, icon: Icon.linkedin, external: true },
  { code: "03", label: "GitHub", handle: "github.com/gocando", href: GITHUB, icon: Icon.github, external: true },
  { code: "04", label: "Resume", handle: "Grecia_Ocando_Resume.pdf", href: RESUME, icon: Icon.file, external: true },
];

const LOG: [string, React.ReactNode][] = [
  ["opening channel to subject", <span className="text-emerald-300">ok</span>],
  ["subject", <span className="text-white">OCANDO, GRECIA</span>],
  ["base", <>ORLANDO, FL <span className="text-white/55">[{COORDS}]</span></>],
  ["status", <span className="text-emerald-300">OPEN TO SOC ROLES</span>],
];

export default function Contact() {
  return (
    <>
      <PageHeader
        code="06"
        name="Secure Channel"
        plain="Contact"
        meta={[
          ["CHANNEL", "OPEN"],
          ["LANGUAGES", "EN · ES · FR"],
          ["BASE", "ORLANDO, FL"],
          ["STATUS", "OPEN TO SOC ROLES"],
        ]}
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <section className="card brackets relative overflow-hidden" aria-label="Contact">
          {/* header strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-300/[0.1] bg-[#050c15] px-5 py-3 font-mono text-[11px] tracking-[0.2em] md:px-8">
            <span className="text-white/60">
              SECURE CHANNEL · <span className="text-cyan-300/90">SESSION GO-2026</span>
            </span>
            <span className="flex items-center gap-2 text-emerald-300/90">
              <span aria-hidden className="hud-blink h-1.5 w-1.5 rounded-full bg-emerald-400" />
              CHANNEL OPEN
            </span>
          </div>

          <div className="grid gap-10 p-5 md:p-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:p-10">
            {/* console */}
            <div className="min-w-0">
              <div className="font-mono text-[13px] leading-[1.9] text-white/70 md:text-[14px]">
                {LOG.map(([k, v], i) => (
                  <p key={k} className="channel-line" style={{ animationDelay: `${0.15 + i * 0.22}s` }}>
                    <span className="text-cyan-300/80">&gt;</span> {k}
                    {i === 0 ? " ........ " : ": "}
                    {v}
                  </p>
                ))}
                <p className="channel-line" style={{ animationDelay: `${0.15 + LOG.length * 0.22}s` }}>
                  <span className="text-cyan-300/80">&gt;</span> awaiting transmission<span aria-hidden className="type-caret" />
                </p>
              </div>

              <h2 className="mt-8 font-display text-[clamp(56px,9vw,112px)] font-bold uppercase leading-[0.85] text-white">
                Let's <span className="name-outline">connect.</span>
              </h2>

              <div className="mt-8">
                <p className="mb-2 font-mono text-[11px] tracking-[0.22em] text-white/55">TRANSMIT TO</p>
                <CopyEmail email={EMAIL} />
              </div>

              <p className="mt-8 inline-flex items-center gap-2 font-mono text-[12px] tracking-[0.14em] text-white/60">
                {Icon.pin}
                ORLANDO, FLORIDA
              </p>
            </div>

            {/* uplinks */}
            <div>
              <p className="mb-3 font-mono text-[11px] tracking-[0.22em] text-white/55">UPLINKS // {UPLINKS.length} AVAILABLE</p>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {UPLINKS.map((u) => (
                  <li key={u.code}>
                    <a
                      href={u.href}
                      {...(u.external ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="file-tab group relative flex h-full flex-col gap-4 overflow-hidden border border-cyan-300/[0.15] bg-[#040a12]/80 p-5"
                    >
                      <span className="flex items-center justify-between font-mono text-[10.5px] tracking-[0.2em]">
                        <span className="text-cyan-300/80">UPLINK {u.code}</span>
                        <span className="text-white/55 transition-colors group-hover:text-cyan-200">{u.icon}</span>
                      </span>
                      <span className="font-display text-[34px] font-semibold uppercase leading-none text-white transition-colors group-hover:text-cyan-200">
                        {u.label}
                      </span>
                      <span className="flex items-center justify-between gap-3 font-mono text-[11px] text-white/60">
                        <span className="truncate">{u.handle}</span>
                        <span className="shrink-0 transition-transform group-hover:translate-x-1">→</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
      <FileNav path="/contact" />
    </>
  );
}
