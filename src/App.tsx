import { lazy, Suspense, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import ScrollProgress from "./components/ScrollProgress";
import useSectionObserver from "./useSectionObserver";
import ProjectCard from "./components/ProjectCard";
import { PROJECTS, type Category } from "./data/projects";
import { Reveal } from "./utils/Reveal";

// three.js is heavy: load the hero background separately so content renders first
const StarBack = lazy(() => import("./components/StarBack"));

/* ---------- Contact details ---------- */
const EMAIL = "gree1819@gmail.com";
const GITHUB = "https://github.com/gocando";
const LINKEDIN = "https://www.linkedin.com/in/greciaocando";
const RESUME = "/Grecia_Ocando_Resume.pdf";

/* ---------- Layout ---------- */
type SectionProps = { id: string; className?: string; children: React.ReactNode };
const Section: React.FC<SectionProps> = ({ id, className = "", children }) => (
  <section id={id} className={`py-20 md:py-28 scroll-mt-16 ${className}`}>
    <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6">{children}</div>
  </section>
);

function Heading({ index, label, title, intro }: { index: string; label: string; title: string; intro?: string }) {
  return (
    <Reveal>
      <header className="mb-10 md:mb-12 max-w-2xl">
        <p className="font-mono text-xs text-cyan-300/70 mb-3">
          <span className="text-white/30">{index} /</span> {label}
        </p>
        <h2 className="text-3xl md:text-[42px] font-semibold leading-tight">{title}</h2>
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
    <div className="fixed top-3 md:top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1.5rem)]">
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
type Job = {
  role: string;
  org: string;
  place: string;
  dates: string;
  current?: boolean;
  compact?: boolean;
  bullets: string[];
};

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

/* ---------- Contact helpers ---------- */
function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } finally {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <button onClick={copy} className="btn btn-ghost relative text-sm">
      <span className="font-mono text-white/60">{email}</span>
      <span className="text-white/25">·</span>
      {copied ? "Copied" : "Copy"}
      <span aria-live="polite" className="sr-only">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </button>
  );
}

function QuickMail({ to }: { to: string }) {
  const [subject, setSubject] = useState("Let's work together");
  const [body, setBody] = useState("Hi Grecia, I'd love to talk about...");
  const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const field =
    "w-full rounded-lg bg-[#080b0f] border border-white/[0.08] focus:border-cyan-400/70 outline-none px-4 py-3 text-[15px] transition-colors";

  return (
    <div className="card p-6 md:p-7">
      <h3 className="text-lg font-semibold">Quick mail</h3>
      <p className="text-white/50 text-sm mt-1 mb-5">Opens your mail app.</p>

      <label htmlFor="qm-subject" className="block text-sm text-white/60 mb-1.5">
        Subject
      </label>
      <input id="qm-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={`${field} mb-4`} />

      <label htmlFor="qm-body" className="block text-sm text-white/60 mb-1.5">
        Message
      </label>
      <textarea id="qm-body" value={body} onChange={(e) => setBody(e.target.value)} rows={6} className={`${field} mb-5`} />

      <a href={mailto} className="btn btn-secondary">
        Open in Mail →
      </a>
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
                <ProjectCard key={p.key} p={p} />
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen">
        <ScrollProgress />
        <Suspense fallback={null}>
          <StarBack visible={active === "home"} />
        </Suspense>
        <Nav active={active} />

        <main>
          {/* HOME */}
          <section id="home" className="relative min-h-[100svh] grid place-items-center text-center px-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="relative z-10 max-w-3xl"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 text-[13px] text-white/70 mb-8">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Open to cybersecurity opportunities
              </span>
              <h1 className="text-[44px] leading-[1.05] sm:text-6xl md:text-7xl font-semibold">
                Hi, I'm <span className="text-gradient">Grecia Ocando</span>.
              </h1>
              <p className="mt-6 text-lg md:text-2xl text-white/85">
                <span className="block sm:inline">Computer Science Graduate</span>
                <span aria-hidden className="hidden sm:inline mx-3 text-white/25">|</span>
                <span className="block sm:inline text-cyan-200">Defensive Cybersecurity</span>
              </p>
              <p className="mt-4 font-mono text-[12px] sm:text-[13px] md:text-sm text-white/45 cursor text-balance">
                soc analysis · threat detection · incident response
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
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
          </section>

          {/* ABOUT */}
          <Section id="about">
            <Heading index="01" label="about" title="About me" />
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
                <img
                  src="/graduation.jpg"
                  alt="Grecia Ocando at her University of Florida graduation"
                  loading="lazy"
                  decoding="async"
                  width={960}
                  height={1200}
                  className="w-full aspect-[4/5] object-cover rounded-2xl border border-white/[0.08]"
                />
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
            <Heading index="02" label="experience" title="Experience" />
            <ol className="relative border-l border-white/[0.08] ml-1.5 space-y-6">
              {JOBS.map((j) => (
                <li key={j.role} className="relative pl-7 md:pl-9">
                  <span
                    aria-hidden
                    className={`absolute -left-[5px] top-7 h-2.5 w-2.5 rounded-full ring-4 ring-[#080b0f] ${
                      j.current ? "bg-cyan-400" : "bg-white/25"
                    }`}
                  />
                  <Reveal>
                    <div className={`card card-hover ${j.compact ? "p-5" : "p-6 md:p-7"}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <h3 className={`${j.compact ? "text-lg" : "text-xl"} font-semibold`}>{j.role}</h3>
                        <span className="font-mono text-xs text-white/45">{j.dates}</span>
                      </div>
                      <p className="mt-1 text-sm text-white/50">
                        {j.org} · {j.place}
                      </p>
                      <ul className={`${j.compact ? "mt-3 text-sm text-white/60" : "mt-4 text-[15px] text-white/70"} space-y-2 leading-relaxed`}>
                        {j.bullets.map((b) => (
                          <li key={b} className="flex gap-3">
                            <span aria-hidden className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-cyan-400/80" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </Section>

          {/* PROJECTS */}
          <Section id="projects">
            <Heading
              index="03"
              label="projects"
              title="Projects"
              intro="Security labs and engagements first, followed by software I've built. Open any card for the full details."
            />
            <Projects />
          </Section>

          {/* SKILLS */}
          <Section id="skills">
            <Heading index="04" label="skills" title="Technical Skills" />
            <Reveal>
              <dl className="card divide-y divide-white/[0.06]">
                {SKILLS.map((g) => (
                  <div key={g.title} className="grid gap-3 p-5 md:p-6 md:grid-cols-[13rem_1fr] md:gap-6">
                    <dt className="text-sm font-medium text-white/85 md:pt-1">{g.title}</dt>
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
            </Reveal>
          </Section>

          {/* EDUCATION & CERTIFICATIONS */}
          <Section id="education">
            <Heading index="05" label="education" title="Education & Certifications" />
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
          <Section id="contact">
            <Heading index="06" label="contact" title="Get in touch" />
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
              <Reveal>
                <div>
                  <p className="text-white/70 text-[17px] leading-relaxed mb-7">
                    I'm looking for opportunities in defensive security and SOC analysis. If you're hiring, want to
                    collaborate, or just want to say hi, my inbox is open.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a className="btn btn-primary" href={`mailto:${EMAIL}`}>
                      Email me
                    </a>
                    <a className="btn btn-secondary" href={LINKEDIN} target="_blank" rel="noreferrer">
                      LinkedIn
                    </a>
                    <a className="btn btn-secondary" href={GITHUB} target="_blank" rel="noreferrer">
                      GitHub
                    </a>
                    <a className="btn btn-secondary" href={RESUME} target="_blank" rel="noreferrer">
                      Resume
                    </a>
                  </div>
                  <div className="mt-5">
                    <CopyEmailButton email={EMAIL} />
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <QuickMail to={EMAIL} />
              </Reveal>
            </div>
          </Section>
        </main>

        <footer className="border-t border-white/[0.06] py-8 text-center text-sm text-white/40">
          © {new Date().getFullYear()} Grecia Ocando · <span className="font-mono">greciaocando.com</span>
        </footer>
      </div>
    </MotionConfig>
  );
}
