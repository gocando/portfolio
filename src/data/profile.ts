import type { Job } from "../components/IncidentLog";
import { PROJECTS } from "./projects";

/* ---------- Contact ---------- */
export const EMAIL = "gree1819@gmail.com";
export const GITHUB = "https://github.com/gocando";
export const LINKEDIN = "https://www.linkedin.com/in/greciaocando";
export const RESUME = "/Grecia_Ocando_Resume.pdf";
export const COORDS = "28.5384° N · 81.3789° W";

/* ---------- Experience ---------- */
export const JOBS: Job[] = [
  {
    role: "Technology Associate",
    org: "Osceola County Tech Library",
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
    bullets: [
      "Managed a portfolio of more than 30 clients by evaluating risk and recommending appropriate insurance coverage.",
      "Maintained confidential client records while ensuring accurate documentation and regulatory compliance.",
      "Explained policy options in English and Spanish to help clients make informed coverage decisions.",
    ],
  },
];

/* ---------- Skills ---------- */
export const SKILLS: { title: string; accent?: boolean; items: string[] }[] = [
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

export const COURSEWORK_SECURITY = [
  "Ethical Hacking",
  "Enterprise Security",
  "Computer & Information Security",
  "Cyber-Physical System Security",
];
export const COURSEWORK_OTHER = [
  "Operating Systems",
  "Database Systems",
  "Data Structures & Algorithms",
  "Computer Organization",
  "Programming Language Concepts",
  "Software Engineering",
];

/* ---------- File index: every page of the site ---------- */
export type FileEntry = {
  code: string; // "01"
  path: string; // "/dossier"
  name: string; // cinematic name
  plain: string; // recruiter-friendly name
  blurb: string;
  meta: string;
};

export const FILES: FileEntry[] = [
  { code: "01", path: "/dossier", name: "Dossier", plain: "About", blurb: "Subject profile, goals and focus areas.", meta: "1 subject" },
  { code: "02", path: "/log", name: "Field Log", plain: "Experience", blurb: "Timestamped record of assignments.", meta: `${JOBS.length} entries` },
  { code: "03", path: "/cases", name: "Case Files", plain: "Projects", blurb: "Security operations and software builds.", meta: `${PROJECTS.length} cases` },
  { code: "04", path: "/inventory", name: "Inventory", plain: "Skills", blurb: "Homelab tools, concepts and languages.", meta: `${SKILLS.length} nodes` },
  { code: "05", path: "/credentials", name: "Credentials", plain: "Education", blurb: "Degree, honors, certifications and next steps.", meta: "3 records" },
  { code: "06", path: "/contact", name: "Secure Channel", plain: "Contact", blurb: "Open a line to the subject.", meta: "online" },
];
