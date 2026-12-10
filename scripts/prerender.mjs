// Pre-render every page to static HTML at build time.
// GitHub Pages serves static files only, so each route gets its own
// index.html containing the page's real content (fast first paint, readable
// by search engines and link previews), its own title/description, and its
// main image preloaded. React then hydrates it in the browser.
// Anything unknown gets the plain app shell as 404.html (rendered client-side).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { render } = await import(pathToFileURL(resolve("dist-ssr/entry-server.js")).href);

const dist = "dist";
const shell = readFileSync(join(dist, "index.html"), "utf8");
const src = readFileSync("src/data/projects.ts", "utf8");

// pull each project's key, title, summary and first screenshot from the data file
const cases = src
  .split(/\n  \{\n    key: /)
  .slice(1)
  .map((block) => ({
    key: block.match(/^"([\w-]+)"/)[1],
    title: block.match(/\n    title: "([^"]+)"/)[1],
    summary: (block.match(/\n    summary:\s*\n?\s*"([^"]+)"/) || [])[1] || "",
    image: (block.match(/src: "([^"]+)"/) || [])[1],
  }));

const pages = [
  { path: "", title: "", desc: "", image: "/graduation.jpg" },
  { path: "dossier", title: "Dossier · About", desc: "About Grecia Ocando: UF Computer Science graduate (Cum Laude) focused on defensive cybersecurity, SOC analysis and incident response.", image: "/graduation.jpg" },
  { path: "log", title: "Field Log · Experience", desc: "Experience of Grecia Ocando: Technology Associate at Osceola County Tech Library, Database Systems Teaching Assistant at UF." },
  { path: "cases", title: "Case Files · Projects", desc: "Cybersecurity and software projects by Grecia Ocando: penetration testing, hardening labs, SIEM investigations and full-stack builds." },
  { path: "inventory", title: "Inventory · Skills", desc: "Skills and tools: Splunk, Wireshark, Nessus, Nmap, Burp Suite, Active Directory, Python, SQL, React, Django and more." },
  { path: "credentials", title: "Credentials · Education", desc: "B.S. in Computer Science (Cybersecurity specialization), University of Florida, Cum Laude, 2026. CompTIA Security+ in progress; master's in Cybersecurity application submitted." },
  { path: "contact", title: "Secure Channel · Contact", desc: "Contact Grecia Ocando, based in Orlando, Florida, open to SOC analyst and defensive cybersecurity roles." },
  ...cases.map((c) => ({ path: `cases/${c.key}`, title: `${c.title} · Case Files`, desc: c.summary, image: c.image })),
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

for (const p of pages) {
  let html = shell;
  if (p.title) {
    const full = `${esc(p.title)} | Grecia Ocando`;
    const url = `https://greciaocando.com/${p.path}`;
    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${full}</title>`)
      .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
      .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
      .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${full}$2`)
      .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${full}$2`);
  }
  if (p.desc) {
    html = html
      .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(p.desc)}$2`)
      .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(p.desc)}$2`)
      .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(p.desc)}$2`);
  }
  if (p.image) html = html.replace("</head>", `  <link rel="preload" as="image" href="${p.image}" fetchpriority="high">\n  </head>`);
  const markup = await render(`/${p.path}`);
  html = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
  // GitHub Pages serves /dossier from dossier.html (no redirect) and /dossier/ from dossier/index.html
  const out = join(dist, p.path, "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  if (p.path) writeFileSync(join(dist, `${p.path}.html`), html);
}

writeFileSync(join(dist, "404.html"), shell); // unknown paths: client-rendered "file not found"
rmSync("dist-ssr", { recursive: true, force: true });
console.log(`prerender: wrote ${pages.length} pre-rendered pages + 404.html`);
