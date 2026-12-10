import PageHeader, { FileNav } from "../components/layout/PageHeader";
import SubjectDossier from "../components/SubjectDossier";
import { Reveal } from "../utils/Reveal";

const FOCUS = ["Defensive Security", "SOC Analysis", "Threat Detection", "Incident Response", "Digital Forensics"];

export default function Dossier() {
  return (
    <>
      <PageHeader
        code="01"
        name="Dossier"
        plain="About"
        meta={[
          ["SUBJECT", "OCANDO, GRECIA"],
          ["BASE", "ORLANDO, FL"],
          ["CLASS", "DEFENSIVE"],
          ["STATUS", "ACTIVE"],
        ]}
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 md:grid-cols-[1.35fr_1fr] md:gap-14">
        <Reveal>
          <section aria-label="Background">
            <h2 className="label mb-4">Background</h2>
            <div className="space-y-5 text-[17px] leading-relaxed text-white/70">
              <p>
                I graduated <strong className="font-medium text-white">cum laude</strong> from the{" "}
                <strong className="font-medium text-white">University of Florida 🐊</strong> in May 2026 with a{" "}
                <strong className="font-medium text-white">B.S. in Computer Science</strong>, a specialization in{" "}
                <strong className="font-medium text-white">Cybersecurity</strong>, and a 3.5 GPA.
              </p>
              <p>
                I currently work as a Technology Associate at the{" "}
                <strong className="font-medium text-white">Osceola Tech Library</strong>, where I support technology
                operations, assist users, and help make emerging technologies more accessible to the community.
              </p>
              <p>
                My focus is <strong className="font-medium text-white">defensive security</strong>: threat detection,
                incident response, and digital forensics. Through academic projects and hands-on labs I've worked on
                penetration testing, network security, vulnerability assessments, SIEM analysis in Splunk, and log
                analysis.
              </p>
              <p>
                My software development background complements my security work. Having built full-stack and systems
                projects in React, Django, Node, and C++, including role-based access control for my senior design
                project, I understand how applications are put together, which helps me see where they can break and
                how to defend them.
              </p>
            </div>

            <div className="mt-12 grid gap-8 border-t border-cyan-300/[0.1] pt-8 sm:grid-cols-2">
              <div>
                <h2 className="label mb-3">Professional goals</h2>
                <p className="leading-relaxed text-white/70">
                  I'm looking to start my career in defensive security, ideally as a{" "}
                  <strong className="font-medium text-white">SOC analyst</strong>, working on threat detection and
                  incident response. Longer term, I plan to pursue a{" "}
                  <strong className="font-medium text-white">master's degree in Cybersecurity</strong>.
                </p>
              </div>
              <div>
                <h2 className="label mb-3">Focus areas</h2>
                <div className="flex flex-wrap gap-1.5">
                  {FOCUS.map((s) => (
                    <span key={s} className="tag tag-accent">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal delay={0.08}>
          <SubjectDossier />
        </Reveal>
      </div>

      <FileNav path="/dossier" />
    </>
  );
}
