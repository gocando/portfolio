import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import ScrollProgress from "./components/ScrollProgress";
import useSectionObserver from "./useSectionObserver";
import ProjectCard from "./components/ProjectCard";
import { PROJECTS, type Category } from "./data/projects";
import { Reveal } from "./utils/Reveal";
import HeroArt from "./components/HeroArt";
import BootSequence from "./components/BootSequence";
import SubjectDossier from "./components/SubjectDossier";
import HudBar from "./components/HudBar";
import CursorTrail from "./components/CursorTrail";
import SectionTransition from "./components/SectionTransition";
import ToolMarquee from "./components/ToolMarquee";
import DecryptText from "./components/DecryptText";
import IncidentLog, { type Job } from "./components/IncidentLog";
import { canUseRichEffects, startSmoothScroll, stopSmoothScroll } from "./lib/motion";

/* ---------- Contact details ---------- */
const EMAIL = "gree1819@gmail.com";
const GITHUB = "https://github.com/gocando";
const LINKEDIN = "https://www.linkedin.com/in/greciaocando";
const RESUME = "/Grecia_Ocando_Resume.pdf";

/* ---------- Layout ---------- */
type SectionProps = { id: string; className?: string; children: React.ReactNode };
const Section: React.FC<SectionProps> = ({ id, className = "", children }) => (
  <section id={id} className={`py-20 md:py-28 scroll-mt-24 ${className}`}>
    <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6">{children}</div>
  </section>
);

function Heading({ index, label, title, intro }: { index: string; label: string; title: string; intro?: string }) {
  return (
    <Reveal>
      <header className="mb-10 md:mb-12 max-w-2xl">
        <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-cyan-300/75 mb-3">
          <span className="text-white/55">Module {index} ·</span> {label}
        </p>
        <h2 className="text-3xl md:text-[42px] font-semibold leading-tight">
          <DecryptText text={title} />
        </h2>
        {intro && <p className="mt-3 text-white/55">{intro}</p>}
      </header>
    </Reveal>
  );
}

/* ---------- Nav ---------- */
const NAV_ITEMS = [
  ["Home", "home"],
  ["About", "about"],
  ["Experience", "experience"],
  ["Projects", "projects"],
  ["Skills", "skills"],
  ["Education", "education"],
  ["Contact", "contact"],
] as const;

function Nav({ active }: { active: string }) {
  return (
    <div className="fixed top-10 md:top-11 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1.5rem)]">
      <nav
        aria-label="Sections"
        className="flex gap-0.5 overflow-x-auto text-[13px] rounded-full bg-[#0b0f14]/80 backdrop-blur-md px-1.5 py-1.5 border border-white/[0.08]"
      >
        {NAV_ITEMS.map(([label, id]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "true" : undefined}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full transition-colors ${
              active === id ? "bg-white/[0.08] text-white" : "text-white/55 hover:text-white"
            }`}
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}

/* ---------- Small bits ---------- */
const Tag: React.FC<React.PropsWithChildren<{ accent?: boolean }>> = ({ children, accent }) => (
  <span className={`tag ${accent ? "tag-accent" : ""}`}>{children}</span>
);

/* ---------- Experience ---------- */
const JOBS: Job[] = [
  {
    role: "Technology Associate",
    org: "Osceola Tech Library",
    place: "Kissimmee, FL",
    dates: "September 2026 – Present",
    current: true,
    bullets: [
      "Provide frontline technical assistance to patrons using computers, devices, digital resources, and library technology.",
      "Set up and troubleshoot new technology and equipment while following established operational procedures.",
      "Explain technical concepts and solutions clearly to users with varying levels of technical experience.",
    ],
  },
  {
    role: "Teaching Assistant, Database Systems",
    org: "University of Florida",
    place: "Gainesville, FL",
    dates: "May 2025 – December 2025",
    bullets: [
      "Supported students in a 200+ student database systems course by troubleshooting SQL queries and database design during weekly office hours.",
      "Guided students through SQL query and schema issues while collaborating with faculty and teaching assistants to support course operations.",
    ],
  },
  {
    role: "Insurance Agent",
    org: "Ocando & Tiniacos Insurance",
    place: "Orlando, FL",
    dates: "May 2022 – Present",
    compact: true,
    bullets: [
      "Managed 30+ client accounts, maintaining confidential records and regulatory compliance, and explained coverage options in English and Spanish.",
    ],
  },
];

/* ---------- Skills ---------- */
const SKILLS: { title: string; accent?: boolean; items: string[] }[] = [
  {
    title: "Cybersecurity Tools",
    accent: true,
    items: [
      "Splunk / SPL",
      "Wireshark",
      "Nessus",
      "Nmap",
      "Burp Suite",
      "ffuf",
      "BloodHound",
      "Impacket",
      "NetExec",
      "Evil-WinRM",
      "Kerbrute",
      "Metasploit",
      "Syslog / rsyslog",
      "OpenSSH",
    ],
  },
  {
    title: "Security Concepts",
    accent: true,
    items: [
      "SIEM",
      "Incident Response",
      "Threat Detection",
      "Log Management (CIS Control 8)",
      "Vulnerability Assessment",
      "Network Security",
      "Log Analysis",
      "System Hardening",
      "Active Directory",
      "Role-Based Access Control",
    ],
  },
  { title: "Programming & Scripting", items: ["Python", "SQL", "PowerShell", "Bash", "C++", "JavaScript / TypeScript"] },
  { title: "Operating Systems", items: ["Windows", "Kali Linux", "macOS"] },
  {
    title: "Software Development",
    items: ["React", "Django", "Node.js", "Express.js", "REST APIs", "MySQL / MariaDB", "MongoDB", "Git/GitHub", "Docker"],
  },
  { title: "Languages Spoken", items: ["Spanish (native)", "English (fluent)", "French (intermediate)"] },
];

/* ---------- Icons (inline, decorative) ---------- */
const ico = "h-[18px] w-[18px] shrink-0";
const Icon = {
  mail: (
    <svg viewBox="0 0 24 24" className={ico} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6 8.5-6" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" className={ico} fill="currentColor" aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v6.46h-4v-5.73c0-1.37-.03-3.13-1.9-3.13-1.91 0-2.2 1.49-2.2 3.03v5.83h-4v-12Z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" className={ico} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  ),
  file: (
    <svg viewBox="0 0 24 24" className={ico} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  copy: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  ),
};

function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      /* clipboard blocked: the address is still visible to copy by hand */
    } finally {
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    }
  };
  return (
    <div className="inline-flex items-center gap-2 sm:gap-3 max-w-full">
      <a
        href={`mailto:${email}`}
        className="font-display text-xl sm:text-2xl md:text-[28px] font-medium text-white hover:text-cyan-200 transition-colors break-all"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Email copied" : "Copy email address"}
        title={copied ? "Copied" : "Copy email"}
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition-colors ${
          copied
            ? "border-emerald-400/50 text-emerald-300"
            : "border-white/[0.1] text-white/55 hover:border-cyan-400/50 hover:text-cyan-200"
        }`}
      >
        {copied ? Icon.check : Icon.copy}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </div>
  );
}

/* ---------- Projects ---------- */
const FILTERS: [string, Category | "all"][] = [
  ["All", "all"],
  ["Cybersecurity", "cyber"],
  ["Software Development", "software"],
];

function Projects() {
  const [filter, setFilter] = useState<Category | "all">("all");

  // In "All", a project in both categories shows once, under its first category.
  const groups: [string, typeof PROJECTS][] =
    filter === "all"
      ? [
          ["Cybersecurity", PROJECTS.filter((p) => p.categories[0] === "cyber")],
          ["Software Development", PROJECTS.filter((p) => p.categories[0] === "software")],
        ]
      : [["", PROJECTS.filter((p) => p.categories.includes(filter))]];

  return (
    <>
      <div
        className="mb-10 inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.07] bg-[#0b0f14] p-1"
        role="tablist"
        aria-label="Project categories"
      >
        {FILTERS.map(([label, value]) => {
          const count = PROJECTS.filter((p) => value === "all" || p.categories.includes(value)).length;
          const on = filter === value;
          return (
            <button
              key={value}
              role="tab"
              aria-selected={on}
              onClick={() => setFilter(value)}
              className={`rounded-lg px-3.5 py-2 text-sm transition-colors ${
                on ? "bg-white/[0.08] text-white" : "text-white/55 hover:text-white"
              }`}
            >
              {label} <span className="ml-1 font-mono text-xs text-white/35">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-14">
        {groups.map(([heading, list]) => (
          <div key={heading || "filtered"}>
            {heading && (
              <h3 className="label mb-5 flex items-center gap-3">
                {heading}
                <span className="h-px flex-1 bg-white/[0.06]" />
              </h3>
            )}
            <div className="grid gap-5 md:grid-cols-2 items-start">
              {list.map((p) => (
                <ProjectCard key={p.key} p={p} caseNo={PROJECTS.indexOf(p) + 1} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

const SECTION_IDS = NAV_ITEMS.map(([, id]) => id);

/* ---------- App ---------- */
export default function Portfolio() {
  const active = useSectionObserver(SECTION_IDS);
  const [rich] = useState(canUseRichEffects); // desktop + motion allowed

  useEffect(() => {
    startSmoothScroll();
    return stopSmoothScroll;
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen">
        <BootSequence />
        <HudBar />
        <ScrollProgress />
        <Nav active={active} />
        <SectionTransition />
        {rich && <CursorTrail />}

        <main>
          {/* HOME */}
          <section id="home" className="relative overflow-hidden pt-32 md:pt-36 pb-14 md:pb-16 lg:min-h-[100svh] lg:flex lg:flex-col lg:justify-center">
            <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
              <div className="grid items-center gap-10 lg:gap-4 lg:grid-cols-[1.3fr_1fr]">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="text-center lg:text-left"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 text-[13px] text-white/70 mb-7">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Open to cybersecurity opportunities
                  </span>
                  <p className="mb-3 font-mono text-[11px] tracking-[0.2em] text-cyan-300/70">
                    PROFILE OF INTEREST <span className="text-white/30">//</span> GO-2026
                  </p>
                  <p className="text-lg md:text-xl text-white/60">Hello, I'm</p>
                  <h1 className="mt-1 text-[46px] leading-[1.02] sm:text-6xl md:text-[76px] font-bold text-cyan-300 tracking-tight">
                    Grecia Ocando
                  </h1>
                  <p className="mt-6 text-lg md:text-[22px] text-white/85">
                    <span className="block sm:inline whitespace-nowrap">Computer Science Graduate</span>
                    <span aria-hidden className="hidden sm:inline mx-3 text-white/25">|</span>
                    <span className="block sm:inline whitespace-nowrap text-cyan-200">Defensive Cybersecurity</span>
                  </p>
                  <p className="mt-4 font-mono text-[12px] sm:text-[13px] md:text-sm text-white/45 cursor text-balance">
                    soc analysis · threat detection · incident response
                  </p>
                  <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                    <a href="#projects" className="btn btn-primary">
                      View my work
                    </a>
                    <a href={RESUME} target="_blank" rel="noreferrer" className="btn btn-secondary">
                      Resume
                    </a>
                    <a href="#contact" className="btn btn-link">
                      Get in touch →
                    </a>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
                  className="mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[500px]"
                >
                  <HeroArt />
                </motion.div>
              </div>

              {/* Info strip */}
              <motion.dl
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
                className="mt-12 lg:mt-16 grid sm:grid-cols-3 rounded-2xl border border-white/[0.07] bg-[#0b0f14]/70 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06]"
              >
                {[
                  ["Degree", "B.S. Computer Science, University of Florida", "Cum Laude · May 2026"],
                  ["Focus", "Defensive Cybersecurity", "SOC analysis · threat detection · IR"],
                  ["Certification", "CompTIA Security+", "Currently preparing"],
                ].map(([k, v, sub]) => (
                  <div key={k} className="px-5 py-4 md:px-6 md:py-5 text-left">
                    <dt className="label text-[11px]">{k}</dt>
                    <dd className="mt-1.5 text-[15px] text-white/90 leading-snug">{v}</dd>
                    <dd className="mt-0.5 text-[13px] text-white/55">{sub}</dd>
                  </div>
                ))}
              </motion.dl>
            </div>
          </section>

          <ToolMarquee />

          {/* ABOUT */}
          <Section id="about">
            <Heading index="01" label="Subject profile" title="About me" />
            <div className="grid md:grid-cols-[1.35fr_1fr] gap-10 md:gap-14 items-start">
              <Reveal>
                <div className="space-y-5 text-[17px] text-white/70 leading-relaxed">
                  <p>
                    I graduated <strong className="text-white font-medium">cum laude</strong> from the{" "}
                    <strong className="text-white font-medium">University of Florida 🐊</strong> in May 2026 with a{" "}
                    <strong className="text-white font-medium">B.S. in Computer Science</strong>, a specialization in{" "}
                    <strong className="text-white font-medium">Cybersecurity</strong>, and a 3.5 GPA.
                  </p>
                  <p>
                    I currently work as a Technology Associate at the{" "}
                    <strong className="text-white font-medium">Osceola Tech Library</strong>, where I support
                    technology operations, assist users, and help make emerging technologies more accessible to the
                    community.
                  </p>
                  <p>
                    My focus is <strong className="text-white font-medium">defensive security</strong>: threat
                    detection, incident response, and digital forensics. Through academic projects and hands-on labs
                    I've worked on penetration testing, network security, vulnerability assessments, SIEM analysis in
                    Splunk, and log analysis.
                  </p>
                  <p>
                    My software development background complements my security work. Having built full-stack and
                    systems projects in React, Django, Node, and C++, including role-based access control for my
                    senior design project, I understand how applications are put together, which helps me see where
                    they can break and how to defend them.
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <SubjectDossier />
              </Reveal>
            </div>

            {/* Professional goals */}
            <Reveal>
              <div className="mt-14 grid gap-8 md:grid-cols-2 border-t border-white/[0.07] pt-10">
                <div>
                  <h3 className="label mb-3">Professional goals</h3>
                  <p className="text-white/70 leading-relaxed">
                    I'm looking to start my career in defensive security, ideally as a{" "}
                    <strong className="text-white font-medium">SOC analyst</strong>, working on threat detection and
                    incident response. Longer term, I plan to pursue a{" "}
                    <strong className="text-white font-medium">master's degree in Cybersecurity</strong>.
                  </p>
                </div>
                <div>
                  <h3 className="label mb-3">Focus areas</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {["Defensive Security", "SOC Analysis", "Threat Detection", "Incident Response", "Digital Forensics"].map(
                      (s) => (
                        <Tag key={s} accent>
                          {s}
                        </Tag>
                      )
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </Section>

          {/* EXPERIENCE */}
          <Section id="experience">
            <Heading index="02" label="Log analysis" title="Experience" />
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0b0f14] px-4 py-3 font-mono text-[12px]">
              <span className="text-white/60">
                <span className="text-cyan-300/80">$</span> tail -f career.log
              </span>
              <span className="flex items-center gap-4 text-white/45">
                <span>{JOBS.length} events</span>
                <span className="text-emerald-300/90">
                  <span aria-hidden className="hud-blink mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 align-middle" />
                  LIVE
                </span>
              </span>
            </div>
            <IncidentLog jobs={JOBS} />
          </Section>

          {/* PROJECTS */}
          <Section id="projects">
            <Heading
              index="03"
              label="Case files"
              title="Projects"
              intro="Security labs and engagements first, followed by software I've built. Open any card for the full details."
            />
            <Projects />
          </Section>

          {/* SKILLS */}
          <Section id="skills">
            <Heading index="04" label="Homelab inventory" title="Technical Skills" />
            <Reveal>
              <div className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-[#0b0f14] px-5 py-3 font-mono text-[12px]">
                <span className="text-white/60">
                  <span className="text-cyan-300/80">$</span> homelab --inventory
                </span>
                <span className="text-white/45">
                  {SKILLS.length} nodes · <span className="text-emerald-300/90">all online</span>
                </span>
              </div>
              <dl className="divide-y divide-white/[0.06]">
                {SKILLS.map((g, i) => (
                  <div key={g.title} className="grid gap-3 p-5 md:p-6 md:grid-cols-[13rem_1fr] md:gap-6">
                    <dt className="md:pt-0.5">
                      <span className="flex items-center gap-2 font-mono text-[10.5px] tracking-widest text-white/45">
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px] shadow-emerald-400/60" />
                        NODE-{String(i + 1).padStart(2, "0")} · {g.items.length} ITEMS
                      </span>
                      <span className="mt-1 block text-sm font-medium text-white/85">{g.title}</span>
                    </dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {g.items.map((s) => (
                        <Tag key={s} accent={g.accent}>
                          {s}
                        </Tag>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
              </div>
            </Reveal>
          </Section>

          {/* EDUCATION & CERTIFICATIONS */}
          <Section id="education">
            <Heading index="05" label="Credentials" title="Education & Certifications" />
            <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr] items-start">
              <Reveal>
                <div className="card p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="tag tag-accent">✓ Completed · May 2026</span>
                    <span className="tag">Cum Laude</span>
                  </div>
                  <h3 className="text-2xl font-semibold">University of Florida</h3>
                  <p className="mt-1 text-white/75">
                    Bachelor of Science in Computer Science, Cybersecurity Specialization
                  </p>
                  <p className="mt-1 font-mono text-xs text-white/45">Gainesville, FL · GPA 3.5 / 4.0</p>

                  <h4 className="label mt-7 mb-3">Relevant coursework</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {["Ethical Hacking", "Enterprise Security", "Computer & Information Security", "Cyber-Physical System Security"].map(
                      (c) => (
                        <Tag key={c} accent>
                          {c}
                        </Tag>
                      )
                    )}
                    {[
                      "Operating Systems",
                      "Database Systems",
                      "Data Structures & Algorithms",
                      "Computer Organization",
                      "Programming Language Concepts",
                      "Software Engineering",
                    ].map((c) => (
                      <Tag key={c}>{c}</Tag>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <div className="card p-6 md:p-7">
                  <h4 className="label mb-4">Certifications</h4>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold">CompTIA Security+</h3>
                    <span className="tag tag-accent shrink-0">In progress</span>
                  </div>
                  <p className="mt-2 text-sm text-white/55">Currently preparing for the CompTIA Security+ certification exam.</p>
                </div>
              </Reveal>
            </div>
          </Section>

          {/* CONTACT */}
          <Section id="contact" className="!pb-16 md:!pb-20">
            <Heading index="06" label="Secure channel" title="Let's connect." />
            <Reveal>
              <div className="max-w-2xl -mt-4 md:-mt-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-3 py-1 text-[12px] text-emerald-200/90">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Open to opportunities
                </span>
                <p className="mt-5 text-[17px] leading-relaxed text-white/60">
                  I'm looking for opportunities in defensive cybersecurity and SOC analysis, and I'm always happy to
                  meet people in the field. Whether it's a role, a collaboration, or just a hello, I'd love to hear
                  from you.
                </p>

                <div className="mt-8">
                  <CopyEmail email={EMAIL} />
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  {[
                    ["Email", `mailto:${EMAIL}`, Icon.mail, false],
                    ["LinkedIn", LINKEDIN, Icon.linkedin, true],
                    ["GitHub", GITHUB, Icon.github, true],
                    ["Resume", RESUME, Icon.file, true],
                  ].map(([label, href, icon, external]) => (
                    <a
                      key={label as string}
                      href={href as string}
                      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.02] px-4 py-2.5 text-sm text-white/75 transition-colors hover:border-cyan-400/45 hover:text-white"
                    >
                      <span className="text-white/50 transition-colors group-hover:text-cyan-300">{icon as React.ReactNode}</span>
                      {label as string}
                    </a>
                  ))}
                </div>

                <p className="mt-7 inline-flex items-center gap-1.5 text-sm text-white/45">
                  {Icon.pin}
                  Orlando, Florida
                </p>
              </div>
            </Reveal>
          </Section>
        </main>

        <footer className="border-t border-white/[0.06]">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 sm:px-6 py-6 text-[13px] text-white/55 sm:flex-row">
            <p>© {new Date().getFullYear()} Grecia Ocando</p>
            <p className="flex items-center gap-4">
              <span>Designed &amp; developed by me.</span>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("replay-boot"))}
                className="font-mono text-[12px] text-cyan-300/70 transition-colors hover:text-cyan-200"
              >
                ↻ replay intro
              </button>
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
