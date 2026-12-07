import { useRef, useState } from "react";
import ScrollProgress from "./components/ScrollProgress";
import { motion } from "framer-motion";
import StarBack from "./components/StarBack";
import useSectionObserver from "./useSectionObserver";
import ProjectResumeRow from "./components/ProjectRow";
import { Reveal } from "./utils/Reveal";

/* ---------- Reusable layout ---------- */
type SectionProps = { id: string; className?: string; children: React.ReactNode };
const Section: React.FC<SectionProps> = ({ id, className = "", children }) => (
  <section id={id} className={`min-h-screen py-24 md:py-32 scroll-mt-16 ${className}`}>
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
  ["Skills", "skills"],
  ["Coursework", "coursework"],
  ["Projects", "projects"],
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
              active === id
                ? "bg-cyan-400/15 text-cyan-100"
                : "text-white/65 hover:text-white"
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
}: {
  title: string;
  items: string[];
  accent?: boolean;
}) {
  return (
    <div className={`card p-6 ${accent ? "md:col-span-2" : ""}`}>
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

function CopyEmailButton({ email = "contact@grecia.dev" }) {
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

function QuickMail({ to = "contact@grecia.dev" }) {
  const [subject, setSubject] = useState("Let's work together");
  const [body, setBody] = useState("Hi Grecia, I'd love to talk about...");

  const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body
  )}`;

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

const SECTION_IDS = NAV_ITEMS.map(([, id]) => id);

/* ---------- App ---------- */
export default function Portfolio() {
  const active = useSectionObserver(SECTION_IDS);

  return (
    <div className="min-h-screen text-white">
      <ScrollProgress />
      <StarBack visible={active === "home" || active === "about" || active === "skills"} />
      <Nav active={active} />

      {/* HOME */}
      <Section id="home" className="grid place-items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-200 mb-8">
            <span aria-hidden>🎓</span>
            <span className="hidden sm:inline">UF Computer Science graduate · Cum Laude · Class of 2026</span>
            <span className="sm:hidden">UF CS Grad · Cum Laude '26</span>
          </span>
          <h1 className="text-5xl md:text-7xl font-bold leading-[1.05]">
            Hi, I'm <span className="text-gradient">Grecia Ocando</span>.
          </h1>
          <p className="mt-6 font-mono text-cyan-200/80 text-sm md:text-base cursor">
            cybersecurity · defensive security · threat detection · forensics
          </p>
          <p className="mt-6 text-white/70 text-lg max-w-2xl mx-auto">
            Computer Science graduate specializing in cybersecurity, focused on keeping systems
            and the people who use them safe.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#projects"
              className="px-5 py-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 transition"
            >
              View my work ↓
            </a>
            <a
              href="/Grecia_Ocando_Resume.pdf"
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
                I'm a <strong className="text-white">University of Florida 🐊</strong> graduate with a{" "}
                <strong className="text-white">B.S. in Computer Science</strong> and a specialization in{" "}
                <strong className="text-white">Cybersecurity</strong>, graduating{" "}
                <strong className="text-white">cum laude</strong> in May 2026.
              </p>
              <p>
                I'm currently working at the <strong className="text-white">Osceola Technology Library</strong>,
                where I support technology operations, assist users, and help make emerging
                technologies more accessible to the community.
              </p>
              <p>
                My passion lies in cybersecurity, particularly{" "}
                <strong className="text-white">defensive security</strong>,{" "}
                <strong className="text-white">threat detection</strong>,{" "}
                <strong className="text-white">incident response</strong>, and{" "}
                <strong className="text-white">digital forensics</strong>. Through academic projects and
                hands-on labs, I've gained experience in penetration testing, network security,
                vulnerability assessments, SIEM tools, and log analysis.
              </p>
              <p>
                I'm currently preparing for the <strong className="text-white">CompTIA Security+</strong>{" "}
                certification and planning to pursue a master's degree in Cybersecurity. I'm actively
                seeking opportunities to grow within the cybersecurity industry while continuing to expand
                my technical skills through personal projects and continuous learning.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="space-y-5">
              <div className="card p-3">
                <motion.img
                  src="/professional.jpg"
                  alt="Grecia Ocando"
                  loading="lazy"
                  className="w-full aspect-[4/5] object-cover rounded-[1.1rem]"
                  whileHover={{ scale: 1.015 }}
                  transition={{ type: "spring", stiffness: 200, damping: 18 }}
                />
              </div>

              <dl className="card p-5 grid gap-4 text-sm">
                {[
                  ["Education", "B.S. Computer Science, Cybersecurity · UF, Cum Laude '26"],
                  ["Currently", "Osceola Technology Library"],
                  ["Next up", "CompTIA Security+ · M.S. in Cybersecurity"],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3">
                    <dt className="font-mono text-cyan-300/80">{k}</dt>
                    <dd className="text-white/85">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* SKILLS & TOOLS */}
      <Section id="skills" className="pb-8">
        <Heading index="02" label="skills" title="Skills & Tools" />
        <Reveal>
          <div className="grid gap-5 md:grid-cols-2">
            <SkillGroup
              accent
              title="Cybersecurity"
              items={[
                "Defensive Security",
                "Threat Detection",
                "Incident Response",
                "Digital Forensics",
                "Penetration Testing",
                "Network Security",
                "Vulnerability Assessment",
                "SIEM",
                "Log Analysis",
              ]}
            />
            <SkillGroup
              title="Languages"
              items={["Python", "C++", "SQL", "JavaScript / TypeScript", "HTML / CSS", "MATLAB"]}
            />
            <SkillGroup
              title="Frontend"
              items={["React", "Next.js", "TypeScript", "Tailwind", "CSS", "Framer Motion"]}
            />
            <SkillGroup
              title="Backend & Data"
              items={["Node.js", "Express.js", "REST APIs", "Auth (JWT/OAuth)", "MariaDB", "MySQL", "MongoDB"]}
            />
            <SkillGroup
              title="Dev Tools & Platforms"
              items={["Git/GitHub", "Docker", "VS Code", "Visual Studio", "PyCharm", "IntelliJ", "SolidWorks (basic)"]}
            />
            <SkillGroup
              title="Languages Spoken"
              items={["Spanish (native)", "English (fluent)", "French (intermediate)"]}
            />
          </div>
        </Reveal>
      </Section>

      {/* COURSEWORK */}
      <Section id="coursework" className="pt-16">
        <Heading index="03" label="coursework" title="Coursework" />
        <Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Cyber-Physical System Security", true],
              ["Operating Systems", false],
              ["Computer Organization (CDA3101)", false],
              ["Data Structures & Algorithms (COP3530)", false],
              ["Information & Database Systems", false],
              ["Programming Language Concepts", false],
              ["Discrete Structures", false],
              ["Software Engineering", false],
              ["Intro to Web Dev / Front-End Projects", false],
            ].map(([name, sec]) => (
              <div key={name as string} className="card px-5 py-4 flex items-center gap-3">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${sec ? "bg-emerald-400" : "bg-cyan-400/70"}`}
                />
                <span className="text-white/90">{name}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* PROJECTS */}
      <Section id="projects">
        <Heading index="04" label="projects" title="Projects" />

        <Reveal>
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
        </Reveal>

        <Reveal>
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
        </Reveal>

        <Reveal>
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
        </Reveal>
      </Section>

      {/* CONTACT */}
      <Section id="contact">
        <Heading index="05" label="contact" title="Get in touch!" />

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <Reveal>
            <div>
              <p className="text-white/80 text-lg mb-6">
                I'm open to cybersecurity roles and opportunities to keep learning. Want to collaborate,
                see more of my work, or just say hi? My inbox is open.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 hover:bg-white/10 transition"
                  href="mailto:gree1819@gmail.com"
                >
                  Email
                </a>
                <a
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 hover:bg-white/10 transition"
                  href="https://github.com/gocando/gocando"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
                <a
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 hover:bg-white/10 transition"
                  href="https://www.linkedin.com/in/grecia-ocando-80493b362"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                </a>
                <a
                  className="rounded-xl border border-cyan-300/40 bg-cyan-500/20 px-5 py-3 hover:bg-cyan-500/30 transition"
                  href="/Grecia_Ocando_Resume.pdf"
                  target="_blank"
                  rel="noreferrer"
                >
                  Resume
                </a>
              </div>

              <div className="mt-6">
                <CopyEmailButton email="gree1819@gmail.com" />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <QuickMail to="gree1819@gmail.com" />
          </Reveal>
        </div>

        <footer className="pt-24 pb-6 text-center text-sm text-white/50">
          © {new Date().getFullYear()} Grecia Ocando · <span className="font-mono">greciaocando.com</span>
        </footer>
      </Section>
    </div>
  );
}
