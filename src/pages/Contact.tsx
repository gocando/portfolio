import PageHeader, { FileNav } from "../components/layout/PageHeader";
import { CopyEmail } from "../components/ContactBits";
import { Icon } from "../components/icons";
import { EMAIL, GITHUB, LINKEDIN, RESUME } from "../data/profile";
import { Reveal } from "../utils/Reveal";

const LINKS: [string, string, React.ReactNode, boolean][] = [
  ["Email", `mailto:${EMAIL}`, Icon.mail, false],
  ["LinkedIn", LINKEDIN, Icon.linkedin, true],
  ["GitHub", GITHUB, Icon.github, true],
  ["Resume", RESUME, Icon.file, true],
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
        <Reveal>
          <div className="card relative brackets max-w-3xl p-6 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.2em]">
              <span className="flex items-center gap-2 text-emerald-300/90">
                <span aria-hidden className="hud-blink h-1.5 w-1.5 rounded-full bg-emerald-400" />
                CHANNEL OPEN · OPEN TO OPPORTUNITIES
              </span>
              <span className="text-white/55">HANDSHAKE OK</span>
            </div>

            <h2 className="mt-6 font-display text-5xl font-semibold uppercase leading-none text-white md:text-6xl">Let's connect.</h2>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/65">
              I'm looking for opportunities in defensive cybersecurity and SOC analysis, and I'm always happy to meet
              people in the field. Whether it's a role, a collaboration, or just a hello, I'd love to hear from you.
            </p>

            <div className="mt-8">
              <p className="mb-2 font-mono text-[10.5px] tracking-[0.2em] text-white/50">TRANSMIT TO</p>
              <CopyEmail email={EMAIL} />
            </div>

            <div className="mt-8 flex flex-wrap gap-2.5">
              {LINKS.map(([label, href, icon, external]) => (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group inline-flex items-center gap-2 border border-cyan-300/20 bg-[#03070d]/60 px-4 py-2.5 text-sm text-white/80 transition-colors hover:border-cyan-300/60 hover:text-white"
                >
                  <span className="text-white/55 transition-colors group-hover:text-cyan-300">{icon}</span>
                  {label}
                </a>
              ))}
            </div>

            <p className="mt-8 inline-flex items-center gap-1.5 font-mono text-[12px] tracking-[0.12em] text-white/55">
              {Icon.pin}
              ORLANDO, FLORIDA
            </p>
          </div>
        </Reveal>
      </div>
      <FileNav path="/contact" />
    </>
  );
}
