export const caseId = (n: number) => `CASE-${String(n).padStart(2, "0")}`;

export type Category = "cyber" | "software";

export type Shot = { src: string; alt: string; caption: string };

export type Project = {
  key: string;
  categories: Category[];
  title: string;
  subtitle: string;
  meta?: string;
  /** Extra context shown in the details pop-up (e.g. term, team size). */
  context?: string;
  /** One-line summary shown on the collapsed card. */
  summary: string;
  /** Real screenshots: the first is the card cover. */
  shots?: Shot[];
  /** Terminal-style cover for projects without a screenshot yet. */
  terminal?: { title: string; lines: [string, string][] };
  contributions?: string[];
  groups?: { title: string; bullets: string[]; stack?: string[] }[];
  bulletsTitle?: string;
  bullets?: string[];
  stack: string[];
  links: { label: string; href: string }[];
};

export const PROJECTS: Project[] = [
  {
    key: "pentest",
    categories: ["cyber"],
    title: "Enterprise Network Penetration Test",
    subtitle: "Offensive Security · Active Directory",
    meta: "University of Florida · Gainesville, FL",
    summary:
      "End-to-end penetration test of a simulated enterprise network, from reconnaissance and web application testing through Active Directory compromise and a formal findings report.",
    terminal: {
      title: "engagement-summary",
      lines: [
        ["recon", "service enumeration with Nmap"],
        ["web", "app testing with Burp Suite & ffuf"],
        ["ad enum", "BloodHound & Impacket"],
        ["privesc", "Pass the Hash → DCSync"],
        ["result", "Domain Administrator access"],
        ["report", "15+ documented findings"],
      ],
    },
    bulletsTitle: "Key accomplishments",
    bullets: [
      "Conducted reconnaissance, service enumeration, and web application testing across a simulated enterprise network using Nmap, Burp Suite, and ffuf.",
      "Enumerated Active Directory with BloodHound and Impacket, achieving Domain Administrator access through privilege escalation, Pass the Hash, and DCSync.",
      "Documented more than 15 security findings with supporting evidence, risk ratings, and remediation recommendations in a formal report.",
    ],
    stack: ["Nmap", "Burp Suite", "ffuf", "BloodHound", "Impacket", "Active Directory", "Kali Linux"],
    links: [],
  },
  {
    key: "labs",
    categories: ["cyber"],
    title: "Enterprise Security & System Hardening Labs",
    subtitle: "Blue Team · Hardening · Vulnerability Management",
    meta: "University of Florida · Gainesville, FL",
    context: "Cybersecurity Specialization labs",
    summary:
      "Hands-on labs from my cybersecurity specialization covering centralized logging, secure remote access, and vulnerability assessment.",
    terminal: {
      title: "hardening-labs",
      lines: [
        ["logging", "rsyslog / syslog → central server"],
        ["sources", "AD, database & file-sharing servers"],
        ["control", "CIS Control 8: Audit Log Mgmt"],
        ["ssh", "OpenSSH config & auth review"],
        ["vulns", "Nessus scans → remediation"],
      ],
    },
    groups: [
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
    ],
    stack: ["rsyslog", "Syslog", "OpenSSH", "Nessus", "Linux", "Windows", "Active Directory"],
    links: [],
  },
  {
    key: "codepath",
    categories: ["cyber"],
    title: "SIEM Monitoring & Incident Investigation",
    subtitle: "CodePath CYB102",
    meta: "CodePath · Cybersecurity (CYB102)",
    summary:
      "Hands-on blue-team coursework investigating simulated security incidents: SIEM analysis in Splunk, network traffic analysis in Wireshark, and network monitoring of live system activity.",
    shots: [
      {
        src: "/codepath-ipv4-dashboard.png",
        alt: "Network monitoring dashboard showing IPv4 packets, errors, and UDP traffic",
        caption: "Network monitoring dashboard: IPv4 packets, errors & UDP traffic (CYB102 coursework)",
      },
      {
        src: "/codepath-tcp-sockets.png",
        alt: "Network monitoring dashboard showing TCP socket counts and TCP socket memory over time",
        caption: "Network monitoring dashboard: TCP socket activity & socket memory (CYB102 coursework)",
      },
    ],
    bulletsTitle: "Key accomplishments",
    bullets: [
      "Investigated simulated security incidents across multiple authentication and web server log datasets using Splunk SPL within a SIEM environment.",
      "Built Splunk dashboards to visualize authentication events and support log analysis during simulated incident investigations.",
      "Analyzed network traffic with Wireshark as part of security investigations.",
      "Monitored IPv4 traffic and TCP socket activity on network monitoring dashboards.",
      "Applied the NIST Incident Response Framework to investigate, analyze, and document simulated security events.",
    ],
    stack: ["Splunk", "SPL", "SIEM", "Wireshark", "Network Traffic Analysis", "Network Monitoring", "NIST IR"],
    links: [],
  },
  {
    key: "agc",
    categories: ["cyber", "software"],
    title: "AGC ProPack",
    subtitle: "Senior Design · Secure Full-Stack Web App",
    meta: "University of Florida · Gainesville, FL",
    context: "Senior Design · Spring 2026 · Team of 3",
    summary:
      "A warehouse and shipment management web app that lets a company organize packages, track warehouse receipts, manage storage locations, and handle shipping and billing in one system.",
    shots: [
      {
        src: "/agc-propack-dashboard.jpg",
        alt: "AGC ProPack company dashboard with warehouse receipt, consolidation, and client counts, a 30-day receipts chart, and a ship-type breakdown",
        caption: "Company dashboard, run locally with dummy data",
      },
      {
        src: "/agc-propack-clients.jpg",
        alt: "AGC ProPack client list with search, date filters, and dummy client records",
        caption: "Client (locker) management, with dummy data",
      },
    ],
    contributions: [
      "Designed database structures supporting data integrity and shipment traceability.",
      "Implemented role-based access control and least-privilege principles in the Django application.",
    ],
    bulletsTitle: "Key features",
    bullets: [
      "Warehouse receipt and package tracking, from receiving to shipping.",
      "Inventory and storage location management, with repacking and consolidation.",
      "Company accounts, member management, and role-based access for users.",
      "Billing, payment methods, and subscription management with Stripe.",
    ],
    stack: ["Django", "Django REST Framework", "Python", "React", "TypeScript", "Vite", "SQLite", "Stripe"],
    links: [{ label: "GitHub", href: "https://github.com/carlosf02/acg-propack" }],
  },
  {
    key: "gamer",
    categories: ["software"],
    title: "The Gamer Journal",
    subtitle: "MEAN Stack",
    summary: "Full-stack journaling platform to reflect on gameplay & support mental well-being.",
    shots: [{ src: "/GamerTracker.jpg", alt: "The Gamer Journal preview", caption: "" }],
    bullets: [
      "Full-stack journaling platform to reflect on gameplay & support mental well-being.",
      "Express.js + MongoDB backend with sentiment analysis & routed API calls.",
      "JWT for secure authentication & authorization.",
    ],
    stack: ["MongoDB", "Express", "Angular", "Node", "JWT"],
    links: [{ label: "GitHub", href: "https://github.com/itsomort/gamer-tracker" }],
  },
  {
    key: "littlec",
    categories: ["software"],
    title: "littleC",
    subtitle: "C++",
    summary: "C-style interpreter to evaluate tree-based memory models.",
    shots: [{ src: "/littleC.png", alt: "littleC preview", caption: "" }],
    bullets: [
      "C-style interpreter to evaluate tree-based memory models.",
      "Custom lexer + recursive descent parser for tokenization, validation, and execution.",
      "Runtime charts & automated builds/tests with Makefiles.",
    ],
    stack: ["C++", "Make", "Chart.js"],
    links: [
      { label: "Live Demo", href: "https://www.youtube.com/watch?v=fnTGJZHinwQ&feature=youtu.be" },
      { label: "GitHub", href: "https://github.com/OnStarPrograms/littlec" },
    ],
  },
  {
    key: "minesweeper",
    categories: ["software"],
    title: "Minesweeper Game",
    subtitle: "C++",
    summary: "Algorithms to dynamically generate randomized grids & guarantee solvable states.",
    shots: [{ src: "/Minesweeper.png", alt: "Minesweeper Game preview", caption: "" }],
    bullets: [
      "Algorithms to dynamically generate randomized grids & guarantee solvable states.",
      "UI enabling players to flag, uncover tiles, and determine win/loss states based on logic.",
    ],
    stack: ["C++"],
    links: [],
  },
];
