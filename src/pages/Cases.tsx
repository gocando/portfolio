import { useState } from "react";
import PageHeader, { FileNav } from "../components/layout/PageHeader";
import CaseCard from "../components/ProjectCard";
import { PROJECTS, type Category } from "../data/projects";

const FILTERS: [string, Category | "all"][] = [
  ["All", "all"],
  ["Cybersecurity", "cyber"],
  ["Software Development", "software"],
];

export default function Cases() {
  const [filter, setFilter] = useState<Category | "all">("all");

  // "All": a case in both categories shows once, under its first category
  const groups: [string, typeof PROJECTS][] =
    filter === "all"
      ? [
          ["Cybersecurity operations", PROJECTS.filter((p) => p.categories[0] === "cyber")],
          ["Software builds", PROJECTS.filter((p) => p.categories[0] === "software")],
        ]
      : [["", PROJECTS.filter((p) => p.categories.includes(filter))]];

  return (
    <>
      <PageHeader
        code="03"
        name="Case Files"
        plain="Projects"
        meta={[
          ["CASES", String(PROJECTS.length)],
          ["SECURITY", String(PROJECTS.filter((p) => p.categories.includes("cyber")).length)],
          ["SOFTWARE", String(PROJECTS.filter((p) => p.categories.includes("software")).length)],
          ["STATUS", "ALL CLOSED"],
        ]}
      />
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div role="tablist" aria-label="Case categories" className="mb-10 inline-flex flex-wrap gap-1 border border-cyan-300/[0.12] bg-[#050c15]/80 p-1 font-mono text-[12px] tracking-[0.1em]">
          {FILTERS.map(([label, value]) => {
            const count = PROJECTS.filter((p) => value === "all" || p.categories.includes(value)).length;
            const on = filter === value;
            return (
              <button
                key={value}
                role="tab"
                aria-selected={on}
                onClick={() => setFilter(value)}
                className={`px-3.5 py-2 uppercase transition-colors ${on ? "bg-cyan-300/15 text-cyan-100" : "text-white/55 hover:text-white"}`}
              >
                {label} <span className="ml-1 text-white/55">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-14">
          {groups.map(([heading, list]) => (
            <section key={heading || "filtered"} aria-label={heading || "Filtered cases"}>
              {heading && (
                <h2 className="label mb-5 flex items-center gap-3">
                  {heading}
                  <span className="h-px flex-1 bg-cyan-300/[0.12]" />
                </h2>
              )}
              <ul className="grid gap-5 md:grid-cols-2">
                {list.map((p) => (
                  <li key={p.key}>
                    <CaseCard p={p} caseNo={PROJECTS.indexOf(p) + 1} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <FileNav path="/cases" />
    </>
  );
}
