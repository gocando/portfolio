/** Infinite, edge-faded marquee of tools. Pauses on hover; static under reduced motion. */
const TOOLS = ["Splunk", "Wireshark", "Nmap", "Burp Suite", "Linux", "Python", "React", "Django", "C++"];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {TOOLS.map((t) => (
        <li key={t} className="flex items-center whitespace-nowrap font-mono text-sm md:text-[15px] text-white/50">
          <span className="px-6 md:px-8">{t}</span>
          <span aria-hidden className="text-cyan-400/40">◆</span>
        </li>
      ))}
    </ul>
  );
}

export default function ToolMarquee() {
  return (
    <div
      className="marquee group relative overflow-hidden border-y border-white/[0.06] bg-[#0a0d12] py-4"
      aria-label={`Tools: ${TOOLS.join(", ")}`}
    >
      <div className="marquee-track flex w-max group-hover:[animation-play-state:paused]">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
