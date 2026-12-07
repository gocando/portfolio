/**
 * Hero illustration: concentric rings, a small node network, a faint grid and an
 * outlined shield. Pure SVG + CSS animations (rotation and gentle pulses only);
 * everything stops under prefers-reduced-motion via the global rule in index.css.
 */
const C = 260; // centre of the 520×520 viewBox

const polar = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

// Nodes placed on the rings: [radius, angle]
const NODES: [number, number][] = [
  [125, 20], [125, 110], [125, 200], [125, 290],
  [185, 55], [185, 150], [185, 245], [185, 330],
  [232, 95], [232, 185], [232, 15], [232, 270],
];
const P = NODES.map(([r, a]) => polar(r, a));

// Connections between node indexes (a sparse, believable network)
const LINKS: [number, number][] = [
  [0, 4], [4, 10], [0, 7], [7, 11], [3, 7], [3, 11],
  [1, 4], [1, 5], [5, 8], [5, 9], [2, 5], [2, 6], [6, 9], [6, 11],
];
// Nodes that pulse softly
const PULSE = new Set([4, 6, 9, 10]);

export default function HeroVisual({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 520"
      className={`hero-visual ${className}`}
      role="img"
      aria-label="Illustration of a protected network: a shield at the centre of concentric rings and connected nodes"
    >
      <defs>
        <pattern id="hv-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M26 0H0V26" fill="none" stroke="rgba(103,232,249,0.07)" strokeWidth="1" />
        </pattern>
        <radialGradient id="hv-fade" cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="hv-mask">
          <rect width="520" height="520" fill="url(#hv-fade)" />
        </mask>
        <radialGradient id="hv-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.16" />
          <stop offset="60%" stopColor="#22d3ee" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hv-sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="hv-shield" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* faint grid, fading out toward the edges */}
      <rect width="520" height="520" fill="url(#hv-grid)" mask="url(#hv-mask)" />
      <circle cx={C} cy={C} r="200" fill="url(#hv-glow)" />

      {/* concentric rings */}
      {[70, 125, 185, 232].map((r, i) => (
        <circle key={r} cx={C} cy={C} r={r} fill="none" stroke="#67e8f9" strokeOpacity={0.22 - i * 0.04} />
      ))}

      {/* slow rotating dashed ring + arc */}
      <g className="hv-spin">
        <circle cx={C} cy={C} r="155" fill="none" stroke="#67e8f9" strokeOpacity="0.28" strokeDasharray="2 9" />
      </g>
      <g className="hv-spin-rev">
        <path
          d={`M ${polar(208, -30).join(" ")} A 208 208 0 0 1 ${polar(208, 40).join(" ")}`}
          fill="none"
          stroke="#22d3ee"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d={`M ${polar(208, 150).join(" ")} A 208 208 0 0 1 ${polar(208, 185).join(" ")}`}
          fill="none"
          stroke="#22d3ee"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* very faint radar sweep */}
      <g className="hv-sweep">
        <path d={`M ${C} ${C} L ${C} ${C - 232} A 232 232 0 0 1 ${polar(232, 38).join(" ")} Z`} fill="url(#hv-sweep)" />
      </g>

      {/* network links */}
      <g stroke="#67e8f9" strokeOpacity="0.18" strokeWidth="1">
        {LINKS.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} />
        ))}
      </g>

      {/* nodes */}
      {P.map(([x, y], i) => (
        <g key={i}>
          {PULSE.has(i) && (
            <circle cx={x} cy={y} r="9" fill="none" stroke="#22d3ee" strokeOpacity="0.5" className="hv-pulse" style={{ animationDelay: `${i * 0.7}s` }} />
          )}
          <circle cx={x} cy={y} r={PULSE.has(i) ? 3.5 : 2.6} fill="#0b1117" stroke="#67e8f9" strokeOpacity={PULSE.has(i) ? 0.9 : 0.55} strokeWidth="1.3" />
        </g>
      ))}

      {/* shield */}
      <g transform={`translate(${C - 38} ${C - 46})`}>
        <path
          d="M38 2 L72 14 V44 C72 66 57 82 38 90 C19 82 4 66 4 44 V14 Z"
          fill="url(#hv-shield)"
          stroke="#67e8f9"
          strokeOpacity="0.85"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M38 12 L63 21 V44 C63 60 52 72 38 79 C24 72 13 60 13 44 V21 Z"
          fill="none"
          stroke="#67e8f9"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path d="M26 46 L35 55 L52 36" fill="none" stroke="#a5f3fc" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
