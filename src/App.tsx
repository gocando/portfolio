import { lazy, Suspense, useRef, useState } from "react";
import ScrollProgress from "./components/ScrollProgress";
import { motion, MotionConfig } from "framer-motion";
import useSectionObserver from "./useSectionObserver";
import ProjectResumeRow from "./components/ProjectRow";
import { Reveal } from "./utils/Reveal";

// three.js is heavy: load the hero background separately so content renders first
const StarBack = lazy(() => import("./components/StarBack"));

/* ---------- Contact details ---------- */
const EMAIL = "gree1819@gmail.com";
const GITHUB = "https://github.com/gocando";
const LINKEDIN = "https://www.linkedin.com/in/greciaocando";
const RESUME = "/Grecia_Ocando_Resume.pdf";

/* ---------- Reusable layout ---------- */
type SectionProps = { id: string; className?: string; children: React.ReactNode };
const Section: React.FC<SectionProps> = ({ id, className = "", children }) => (
  <section id={id} className={`py-24 md:py-32 scroll-mt-16 ${className}`}>
    <div className="relative z-10 container mx-auto px-6 max-w-6xl">{children}</div>
  </section>
);

/* Section heading: small mono label + big title */
function Heading({ index, label, title }: { index: string; label: string; title: string }) {
  return (
    <Reveal>
      <div className="mb-10">
        <p className="font-mono text-sm text-cyan-300/80 mb-3">
          <span className="text-white/40">{index} /</span> {label}
        </p>
        <h2 className="text-4xl md:text-5xl font-bold">{title}</h2>
      </div>
    </Reveal>
  );
}

/* ---------- Top nav ---------- */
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
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1.5rem)]">
      <nav className="flex gap-1 overflow-x-auto text-sm rounded-full bg-black/50 backdrop-blur px-2 py-1.5 border border-white/10 shadow-lg shadow-black/30">
        {NAV_ITEMS.map(([label, id]) => (
          <a
            key={id}
            href={`#${id}`}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full transition ${
              active === id ? "bg-cyan-400/15 text-cyan-100" : "text-white/65 hover:text-white"
            }`}
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}

/* ---------- Small UI bits ---------- */
const Pill: React.FC<React.PropsWithChildren<{ accent?: boolean }>> = ({ children, accent }) => (
  <span className={`pill ${accent ? "pill-accent" : ""}`}>{children}</span>
);

function SkillGroup({
  title,
  items,
  accent = false,
  wide = false,
}: {
  title: string;
  items: string[];
  accent?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={`card p-6 ${wide ? "md:col-span-2" : ""}`}>
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        {accent && <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px] shadow-emerald-400" />}
        {title}
      </h3>
      <div className="flex flex-wrap gap-2.5">
        {items.map((s) => (
          <Pill key={s} accent={accent}>
            {s}
          </Pill>
        ))}
      </div>
    </div>
  );
}

type Job = {
  role: string;
  org: string;
  place: string;
  dates: string;
  current?: boolean;
  compact?: boolean; // shorter, de-emphasized entry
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
    <button
      onClick={copy}
      className="relative inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-white/90 hover:bg-white/10 transition"
    >
      <span className="font-mono text-sm text-white/60">{email}</span>
      <span className="text-white/40">·</span>
      Copy
      <span
        aria-live="polite"
        className={`pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md bg-emerald-500/90 px-2 py-1 text-xs text-white shadow transition-opacity ${
          copied ? "opacity-100" : "opacity-0"
        }`}
      >
        Copied!
      </span>
    </button>
  );
}

function QuickMail({ to }: { to: string }) {
  const [subject, setSubject] = useState("Let's work together");
  const [body, setBody] = useState("Hi Grecia, I'd love to talk about...");

  const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="card p-6 md:p-8">
      <h3 className="text-xl font-semibold mb-1">Quick mail</h3>
      <p className="text-white/60 text-sm mb-5">Opens your mail app.</p>

      <label className="block text-sm text-white/70 mb-1">Subject</label>
      <input
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none px-4 py-3 mb-4 transition"
        placeholder="Let's work together"
      />

      <label className="block text-sm text-white/70 mb-1">Message</label>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={7}
        className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none px-4 py-3 mb-5 transition"
        placeholder="Hi Grecia, I'd love to talk about…"
      />

      <a
        href={mailto}
        className="inline-flex items-center rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/40 px-5 py-3 transition"
      >
        Open in Mail →
      </a>
    </div>
  );
}

/* ---------- Projects ---------- */
type Category = "cyber" | "software";
type ProjectDef = { key: string; categories: Category[]; node: React.ReactNode };

const PROJECTS: ProjectDef[] = [
  {
    key: "pentest",
    categories: ["cyber"],
    node: (
      <ProjectResumeRow
        title="Enterprise Network Penetration Test"
        subtitle="Offensive Security · Active Directory"
        meta="University of Florida · Gainesville, FL"
        description="End-to-end penetration test of a simulated enterprise network, from reconnaissance and web application testing through Active Directory compromise and a formal findings report."
        bulletsTitle="Key accomplishments"
        terminal={{
          title: "engagement-summary",
          lines: [
            ["recon", "service enumeration with Nmap"],
            ["web", "app testing with Burp Suite & ffuf"],
            ["ad enum", "BloodHound & Impacket"],
            ["privesc", "Pass the Hash → DCSync"],
            ["result", "Domain Administrator access"],
            ["report", "15+ documented findings"],
          ],
        }}
        bullets={[
          "Conducted reconnaissance, service enumeration, and web application testing across a simulated enterprise network using Nmap, Burp Suite, and ffuf.",
          "Enumerated Active Directory with BloodHound and Impacket, achieving Domain Administrator access through privilege escalation, Pass the Hash, and DCSync.",
          "Documented more than 15 security findings with supporting evidence, risk ratings, and remediation recommendations in a formal report.",
        ]}
        stack={["Nmap", "Burp Suite", "ffuf", "BloodHound", "Impacket", "Active Directory", "Kali Linux"]}
        links={[]}
      />
    ),
  },
  {
    key: "labs",
    categories: ["cyber"],
    node: (
      <ProjectResumeRow
        reverse
        title="Enterprise Security & System Hardening Labs"
        subtitle="Blue Team · Hardening · Vulnerability Management"
        meta="University of Florida · Cybersecurity Specialization"
        description="Hands-on labs from my cybersecurity specialization covering centralized logging, secure remote access, and vulnerability assessment."
        terminal={{
          title: "hardening-labs",
          lines: [
            ["logging", "rsyslog / syslog → central server"],
            ["sources", "AD, database & file-sharing servers"],
            ["control", "CIS Control 8: Audit Log Mgmt"],
            ["ssh", "OpenSSH config & auth review"],
            ["vulns", "Nessus scans → remediation"],
          ],
        }}
        groups={[
          {
            title: "Centralized Logging & Security Monitoring",
            bullets: [
              "Configured a centralized logging environment using rsyslog and syslog.",
              "Centralized logs from Active Directory, database, and file-sharing servers.",
              "Implemented centralized log collection aligned with CIS Control 8: Audit Log Management.",
            ],
            stack: ["Syslog", "rsyslog", "Windows", "Linux", "Active Directory"],
          },
          {
            title: "SSH Hardening",
            bullets: [
              "Completed a hands-on lab focused on securing SSH access and reducing the attack surface of a Linux system.",
              "Reviewed secure configurations and authentication practices.",
            ],
            stack: ["Linux", "OpenSSH", "Bash"],
          },
          {
            title: "Vulnerability Assessment",
            bullets: [
              "Conducted vulnerability assessment exercises using Nessus.",
              "Reviewed identified vulnerabilities, assessed their security implications, and explored remediation recommendations.",
            ],
            stack: ["Nessus", "Vulnerability Management", "Risk Assessment"],
          },
        ]}
        bullets={[]}
        links={[]}
      />
    ),
  },
  {
    key: "codepath",
    categories: ["cyber"],
    node: (
      <ProjectResumeRow
        title="SIEM Monitoring & Incident Investigation"
        subtitle="CodePath CYB102"
        meta="CodePath · Cybersecurity (CYB102)"
        description="Hands-on blue-team coursework investigating simulated security incidents: SIEM analysis in Splunk, network traffic analysis in Wireshark, and network monitoring of live system activity."
        image="/codepath-ipv4-dashboard.png"
        imageAlt="Network monitoring dashboard showing IPv4 packets, errors, and UDP traffic"
        imageCaption="Network monitoring dashboard: IPv4 packets, errors & UDP traffic (CYB102 coursework)"
        imageFit="contain"
        gallery={[
          {
            src: "/codepath-tcp-sockets.png",
            alt: "Network monitoring dashboard showing TCP socket counts and TCP socket memory over time",
            caption: "Network monitoring dashboard: TCP socket activity & socket memory (CYB102 coursework)",
          },
        ]}
        bulletsTitle="Key accomplishments"
        bullets={[
          "Investigated simulated security incidents across multiple authentication and web server log datasets using Splunk SPL within a SIEM environment.",
          "Built Splunk dashboards to visualize authentication events and support log analysis during simulated incident investigations.",
          "Analyzed network traffic with Wireshark as part of security investigations.",
          "Monitored IPv4 traffic and TCP socket activity on network monitoring dashboards.",
          "Applied the NIST Incident Response Framework to investigate, analyze, and document simulated security events.",
        ]}
        stack={["Splunk", "SPL", "SIEM", "Wireshark", "Network Traffic Analysis", "Network Monitoring", "NIST IR"]}
        links={[]}
      />
    ),
  },
  {
    key: "agc",
    categories: ["cyber", "software"],
    node: (
      <ProjectResumeRow
        reverse
        title="AGC ProPack"
        subtitle="Senior Design · Secure Full-Stack Web App"
        meta="University of Florida · Spring 2026 · Team of 3"
        description="A warehouse and shipment management web app that lets a company organize packages, track warehouse receipts, manage storage locations, and handle shipping and billing in one system."
        image="/agc-propack-dashboard.jpg"
        imageAlt="AGC ProPack company dashboard with warehouse receipt, consolidation, and client counts, a 30-day receipts chart, and a ship-type breakdown"
        imageCaption="Company dashboard, run locally with dummy data"
        imageFit="contain"
        gallery={[
          {
            src: "/agc-propack-clients.jpg",
            alt: "AGC ProPack client list with search, date filters, and dummy client records",
            caption: "Client (locker) management, with dummy data",
          },
        ]}
        contributions={[
          "Designed database structures supporting data integrity and shipment traceability.",
          "Implemented role-based access control and least-privilege principles in the Django application.",
        ]}
        bulletsTitle="Key features"
        bullets={[
          "Warehouse receipt and package tracking, from receiving to shipping.",
          "Inventory and storage location management, with repacking and consolidation.",
          "Company accounts, member management, and role-based access for users.",
          "Billing, payment methods, and subscription management with Stripe.",
        ]}
        stack={["Django", "Django REST Framework", "Python", "React", "TypeScript", "Vite", "SQLite", "Stripe"]}
        links={[{ label: "GitHub", href: "https://github.com/carlosf02/acg-propack" }]}
      />
    ),
  },
  {
    key: "gamer",
    categories: ["software"],
    node: (
      <ProjectResumeRow
        title="The Gamer Journal"
        subtitle="MEAN Stack"
        image="/GamerTracker.jpg"
        bullets={[
          "Full-stack journaling platform to reflect on gameplay & support mental well-being.",
          "Express.js + MongoDB backend with sentiment analysis & routed API calls.",
          "JWT for secure authentication & authorization.",
        ]}
        stack={["MongoDB", "Express", "Angular", "Node", "JWT"]}
        links={[{ label: "GitHub", href: "https://github.com/itsomort/gamer-tracker" }]}
      />
    ),
  },
  {
    key: "littlec",
    categories: ["software"],
    node: (
      <ProjectResumeRow
        reverse
        title="littleC"
        subtitle="C++"
        image="/littleC.png"
        bullets={[
          "C-style interpreter to evaluate tree-based memory models.",
          "Custom lexer + recursive descent parser for tokenization, validation, and execution.",
          "Runtime charts & automated builds/tests with Makefiles.",
        ]}
        stack={["C++", "Make", "Chart.js"]}
        links={[
          { label: "Live Demo", href: "https://www.youtube.com/watch?v=fnTGJZHinwQ&feature=youtu.be" },
          { label: "GitHub", href: "https://github.com/OnStarPrograms/littlec" },
        ]}
      />
    ),
  },
  {
    key: "minesweeper",
    categories: ["software"],
    node: (
      <ProjectResumeRow
        title="Minesweeper Game"
        subtitle="C++"
        image="/Minesweeper.png"
        bullets={[
          "Algorithms to dynamically generate randomized grids & guarantee solvable states.",
          "UI enabling players to flag, uncover tiles, and determine win/loss states based on logic.",
        ]}
        stack={["C++"]}
        links={[]}
      />
    ),
  },
];

const FILTERS: [string, Category | "all"][] = [
  ["All", "all"],
  ["Cybersecurity", "cyber"],
  ["Software Development", "software"],
];

function Projects() {
  const [filter, setFilter] = useState<Category | "all">("all");
  const shown = PROJECTS.filter((p) => filter === "all" || p.categories.includes(filter));

  return (
    <>
      <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Project categories">
        {FILTERS.map(([label, value]) => {
          const count = PROJECTS.filter((p) => value === "all" || p.categories.includes(value)).length;
          return (
            <button
              key={value}
              role="tab"
              aria-selected={filter === value}
              onClick={() => setFilter(value)}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                filter === value
                  ? "border-cyan-300/50 bg-cyan-500/20 text-white"
                  : "border-white/15 bg-white/5 text-white/70 hover:text-white"
              }`}
            >
              {label} <span className="ml-1 font-mono text-xs text-white/50">{count}</span>
            </button>
          );
        })}
      </div>

      {filter === "all" && (
        <p className="font-mono text-xs uppercase tracking-wider text-emerald-300/80 mb-6">Cybersecurity</p>
      )}
      {shown.map((p, i) => (
        <div key={p.key}>
          {filter === "all" && i > 0 && shown[i - 1].categories.includes("cyber") && !p.categories.includes("cyber") && (
            <p className="font-mono text-xs uppercase tracking-wider text-cyan-300/80 mb-6 mt-16">
              Software Development
            </p>
          )}
          <Reveal>{p.node}</Reveal>
        </div>
      ))}
    </>
  );
}

const SECTION_IDS = NAV_ITEMS.map(([, id]) => id);

/* ---------- App ---------- */
export default function Portfolio() {
  const active = useSectionObserver(SECTION_IDS);

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen text-white">
      <ScrollProgress />
      <Suspense fallback={null}>
        <StarBack visible={active === "home"} />
      </Suspense>
      <Nav active={active} />

      {/* HOME */}
      <Section id="home" className="min-h-screen grid place-items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-200 mb-8">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Open to cybersecurity opportunities
          </span>
          <h1 className="text-5xl md:text-7xl font-bold leading-[1.05]">
            Hi, I'm <span className="text-gradient">Grecia Ocando</span>.
          </h1>
          <p className="mt-6 text-lg md:text-2xl text-white/90 font-medium">
            Computer Science Graduate
            <span className="mx-3 text-cyan-300/60">|</span>
            <span className="text-cyan-200">Defensive Cybersecurity</span>
          </p>
          <p className="mt-5 font-mono text-emerald-200/70 text-sm md:text-base cursor">
            soc analysis · threat detection · incident response
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#projects"
              className="px-5 py-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 transition"
            >
              View my work ↓
            </a>
            <a
              href={RESUME}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-3 rounded-xl bg-cyan-500/20 border border-cyan-300/40 hover:bg-cyan-500/30 transition"
            >
              Resume
            </a>
            <a
              href="#contact"
              className="px-5 py-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 transition"
            >
              Contact
            </a>
          </div>
        </motion.div>
      </Section>

      {/* ABOUT */}
      <Section id="about">
        <Heading index="01" label="about" title="About me" />
        <div className="grid md:grid-cols-[1.25fr_1fr] gap-12 items-start">
          <Reveal>
            <div className="space-y-5 text-lg text-white/80 leading-relaxed">
              <p>
                I graduated <strong className="text-white">cum laude</strong> from the{" "}
                <strong className="text-white">University of Florida 🐊</strong> in May 2026 with a{" "}
                <strong className="text-white">B.S. in Computer Science</strong>, a specialization in{" "}
                <strong className="text-white">Cybersecurity</strong>, and a 3.5 GPA.
              </p>
              <p>
                I currently work as a Technology Associate at the{" "}
                <strong className="text-white">Osceola Tech Library</strong>, where I support technology
                operations, assist users, and help make emerging technologies more accessible to the community.
              </p>
              <p>
                My focus is <strong className="text-white">defensive security</strong>: threat detection,
                incident response, and digital forensics. Through academic projects and hands-on labs I've
                worked on penetration testing, network security, vulnerability assessments, SIEM analysis in
                Splunk, and log analysis.
              </p>
              <p>
                My software development background complements my security work. Having built full-stack and
                systems projects in React, Django, Node, and C++, including role-based access control for my senior
                design project, I understand how applications are put together, which helps me see where they can
                break and how to defend them.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="card p-3">
              <motion.img
                src="/graduation.jpg"
                alt="Grecia Ocando at her University of Florida graduation"
                loading="lazy"
                className="w-full aspect-[4/5] object-cover rounded-[1.1rem]"
                whileHover={{ scale: 1.015 }}
                transition={{ type: "spring", stiffness: 200, damping: 18 }}
              />
            </div>
          </Reveal>
        </div>

        {/* Professional goals */}
        <Reveal>
          <div className="card mt-12 p-6 md:p-8 grid gap-8 md:grid-cols-[1fr_1fr]">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-emerald-300/80 mb-3">
                Professional goals
              </h3>
              <p className="text-white/80 leading-relaxed">
                I'm looking to start my career in defensive security, ideally as a{" "}
                <strong className="text-white">SOC analyst</strong>, working on threat detection and incident
                response. Longer term, I plan to pursue a{" "}
                <strong className="text-white">master's degree in Cybersecurity</strong>.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-cyan-300/80 mb-3">Focus areas</h3>
              <div className="flex flex-wrap gap-2.5">
                {["Defensive Security", "SOC Analysis", "Threat Detection", "Incident Response", "Digital Forensics"].map(
                  (s) => (
                    <Pill key={s} accent>
                      {s}
                    </Pill>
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
        <div className="relative border-l border-white/10 ml-2 md:ml-3 space-y-8">
          {JOBS.map((j) => (
            <Reveal key={j.role}>
              <div className="relative pl-8 md:pl-10">
                <span
                  className={`absolute -left-[7px] top-7 h-3.5 w-3.5 rounded-full border-2 border-[#0a0e12] ${
                    j.current ? "bg-emerald-400 shadow-[0_0_12px] shadow-emerald-400/70" : "bg-cyan-400/70"
                  }`}
                />
                <div className={`card ${j.compact ? "p-5 opacity-90" : "p-6 md:p-7"}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className={`${j.compact ? "text-lg" : "text-xl md:text-2xl"} font-semibold`}>{j.role}</h3>
                    <span className="font-mono text-sm text-cyan-300/80">{j.dates}</span>
                  </div>
                  <p className="mt-1 text-white/60">
                    {j.org} · {j.place}
                  </p>
                  <ul className={`${j.compact ? "mt-3 text-sm text-white/70" : "mt-4 text-white/80"} space-y-2`}>
                    {j.bullets.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* PROJECTS */}
      <Section id="projects">
        <Heading index="03" label="projects" title="Projects" />
        <Projects />
      </Section>

      {/* SKILLS */}
      <Section id="skills">
        <Heading index="04" label="skills" title="Technical Skills" />
        <Reveal>
          <div className="grid gap-5 md:grid-cols-2">
            <SkillGroup
              accent
              wide
              title="Cybersecurity Tools"
              items={[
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
              ]}
            />
            <SkillGroup
              accent
              title="Security Concepts"
              items={[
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
              ]}
            />
            <SkillGroup
              title="Programming & Scripting"
              items={["Python", "SQL", "PowerShell", "Bash", "C++", "JavaScript / TypeScript"]}
            />
            <SkillGroup title="Operating Systems" items={["Windows", "Kali Linux", "macOS"]} />
            <SkillGroup
              title="Software Development"
              items={["React", "Django", "Node.js", "Express.js", "REST APIs", "MySQL / MariaDB", "MongoDB", "Git/GitHub", "Docker"]}
            />
            <SkillGroup
              wide
              title="Languages Spoken"
              items={["Spanish (native)", "English (fluent)", "French (intermediate)"]}
            />
          </div>
        </Reveal>
      </Section>

      {/* EDUCATION & CERTIFICATIONS */}
      <Section id="education">
        <Heading index="05" label="education" title="Education & Certifications" />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] items-start">
          <Reveal>
            <div className="card p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200">
                  ✓ Completed · May 2026
                </span>
                <span className="rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200">
                  Cum Laude
                </span>
              </div>
              <h3 className="text-2xl font-semibold">University of Florida</h3>
              <p className="mt-1 text-white/80">
                Bachelor of Science in Computer Science, Cybersecurity Specialization
              </p>
              <p className="mt-1 font-mono text-sm text-white/50">Gainesville, FL · GPA 3.5 / 4.0</p>

              <h4 className="mt-6 mb-3 font-mono text-xs uppercase tracking-wider text-cyan-300/80">
                Relevant coursework
              </h4>
              <div className="flex flex-wrap gap-2.5">
                {["Ethical Hacking", "Enterprise Security", "Computer & Information Security", "Cyber-Physical System Security"].map(
                  (c) => (
                    <Pill key={c} accent>
                      {c}
                    </Pill>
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
                  <Pill key={c}>{c}</Pill>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="card p-6 md:p-7">
              <h4 className="font-mono text-xs uppercase tracking-wider text-cyan-300/80 mb-4">Certifications</h4>
              <div className="rounded-2xl border border-dashed border-white/20 p-4 md:p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold">CompTIA Security+</h3>
                  <span className="shrink-0 rounded-full border border-cyan-300/40 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200">
                    In progress
                  </span>
                </div>
                <p className="mt-2 text-sm text-white/60">Currently preparing for the CompTIA Security+ certification exam.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* CONTACT */}
      <Section id="contact" className="min-h-screen">
        <Heading index="06" label="contact" title="Get in touch!" />

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <Reveal>
            <div>
              <p className="text-white/80 text-lg mb-6">
                I'm looking for opportunities in defensive security and SOC analysis. If you're hiring, want to
                collaborate, or just want to say hi, my inbox is open.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 hover:bg-white/10 transition"
                  href={`mailto:${EMAIL}`}
                >
                  Email
                </a>
                <a
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 hover:bg-white/10 transition"
                  href={GITHUB}
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
                <a
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 hover:bg-white/10 transition"
                  href={LINKEDIN}
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                </a>
                <a
                  className="rounded-xl border border-cyan-300/40 bg-cyan-500/20 px-5 py-3 hover:bg-cyan-500/30 transition"
                  href={RESUME}
                  target="_blank"
                  rel="noreferrer"
                >
                  Resume
                </a>
              </div>

              <div className="mt-6">
                <CopyEmailButton email={EMAIL} />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <QuickMail to={EMAIL} />
          </Reveal>
        </div>

        <footer className="pt-24 pb-6 text-center text-sm text-white/50">
          © {new Date().getFullYear()} Grecia Ocando · <span className="font-mono">greciaocando.com</span>
        </footer>
      </Section>
    </div>
    </MotionConfig>
  );
}
