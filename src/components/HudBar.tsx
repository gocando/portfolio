import { useEffect, useState } from "react";

/** Fixed top HUD: status with a blinking green dot, and Grecia's local time (Orlando). */
const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZoneName: "short",
});

export default function HudBar() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const parts = fmt.formatToParts(now);
  const time = parts
    .filter((p) => ["hour", "minute", "second", "literal"].includes(p.type))
    .map((p) => p.value)
    .join("")
    .trim();
  const tz = parts.find((p) => p.type === "timeZoneName")?.value ?? "ET";

  return (
    <div className="fixed inset-x-0 top-0 z-[65] h-7 border-b border-white/[0.06] bg-[#06080b]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-6 font-mono text-[10.5px] sm:text-[11px] tracking-wide text-white/55">
        <p className="flex items-center gap-2 whitespace-nowrap">
          <span aria-hidden className="hud-blink h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>
            STATUS: <span className="text-emerald-300/90">OPEN TO SOC ROLES</span>
          </span>
        </p>
        <p className="whitespace-nowrap" aria-label={`Local time in Orlando: ${time} ${tz}`}>
          <span className="hidden sm:inline text-white/55">ORLANDO · </span>
          <time dateTime={now.toISOString()} className="tabular-nums text-white/70">
            {time}
          </time>{" "}
          <span className="text-white/55">{tz}</span>
        </p>
      </div>
    </div>
  );
}
