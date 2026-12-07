type Link = { label: string; href: string };

export type TerminalCover = {
  title: string;      // shown in the fake window bar
  lines: [string, string][]; // [step, detail]
};

type ProjectResumeRowProps = {
  title: string;              // e.g. "The Gamer Journal"
  subtitle?: string;          // e.g. "MEAN Stack"
  meta?: string;              // e.g. "University of Florida · Spring 2026"
  description?: string;       // short overview paragraph
  contributionsTitle?: string;
  contributions?: string[];   // "my role" bullets (team projects)
  bullets: string[];          // key accomplishments / features
  bulletsTitle?: string;
  stack?: string[];           // ["React","Node","MongoDB","JWT"]
  links: Link[];
  image?: string;             // real screenshot path in /public
  imageAlt?: string;
  imageCaption?: string;      // label shown under the cover image
  imageFit?: "cover" | "contain"; // contain = show whole screenshot (dashboards)
  gallery?: { src: string; alt: string; caption: string }[]; // extra screenshots
  groups?: { title: string; bullets: string[]; stack?: string[] }[]; // e.g. several labs in one card
  terminal?: TerminalCover;   // text cover when no screenshot exists yet
  reverse?: boolean;          // flip media/text
};

const Tag: React.FC<React.PropsWithChildren> = ({ children }) => (
  <span className="inline-flex items-center rounded-full border border-white/12 bg-white/5 px-3 py-1 font-mono text-[12px] text-white/80">
    {children}
  </span>
);

function Terminal({ cover }: { cover: TerminalCover }) {
  return (
    <div className="rounded-2xl bg-[#05080b] border border-white/5 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        <span className="ml-3 font-mono text-xs text-white/40">{cover.title}</span>
      </div>
      <div className="grid gap-3 px-5 py-6 md:px-6 md:py-7 font-mono text-[13px] md:text-sm">
        {cover.lines.map(([k, v]) => (
          <div key={k} className="flex gap-3">
            <span className="text-emerald-400 shrink-0">❯</span>
            <span className="text-cyan-300 shrink-0 w-[4.5rem] md:w-24">{k}</span>
            <span className="text-white/75">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-white/85">
      {items.map((b) => (
        <li key={b} className="flex gap-3">
          <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80" />
          <span>{b}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ProjectResumeRow({
  title,
  subtitle,
  meta,
  description,
  contributionsTitle = "My contributions",
  contributions,
  bullets,
  bulletsTitle,
  stack = [],
  links,
  image,
  imageAlt,
  imageCaption,
  imageFit = "cover",
  gallery = [],
  groups = [],
  terminal,
  reverse = false,
}: ProjectResumeRowProps) {
  const hasMedia = Boolean(image || terminal);

  return (
    <article
      className={`grid gap-6 md:gap-8 items-start mb-10 md:mb-12 ${hasMedia ? "md:grid-cols-2" : ""} ${
        hasMedia && reverse ? "md:[&>*:first-child]:order-2" : ""
      }`}
    >
      {/* Media (only when there is a real screenshot or an explicit cover) */}
      {hasMedia && (
      <div className="card p-3 overflow-hidden group flex flex-col gap-3">
        {image ? (
          <figure>
            <a href={image} target="_blank" rel="noreferrer" title="Open full-size screenshot">
              <img
                src={image}
                decoding="async"
                alt={imageAlt ?? `${title} preview`}
                loading="lazy"
                className={`w-full rounded-2xl transition duration-500 ${
                  imageFit === "contain"
                    ? "h-auto bg-black/40"
                    : "h-[280px] md:h-[360px] object-cover object-top group-hover:scale-[1.02]"
                }`}
              />
            </a>
            {imageCaption && (
              <figcaption className="mt-2 px-1 font-mono text-xs text-white/50">{imageCaption}</figcaption>
            )}
          </figure>
        ) : terminal ? (
          <Terminal cover={terminal} />
        ) : (
          <div className="h-[280px] md:h-[360px] rounded-2xl bg-gradient-to-br from-cyan-900/30 via-slate-900/20 to-emerald-900/30 grid place-items-center">
            <div className="text-center text-white/70 text-sm">Screenshot coming soon</div>
          </div>
        )}

        {gallery.map((g) => (
          <figure key={g.src} className="mt-2">
            <a href={g.src} target="_blank" rel="noreferrer" title="Open full-size screenshot">
              <img src={g.src} alt={g.alt} loading="lazy" className="w-full h-auto rounded-2xl bg-black/40" />
            </a>
            <figcaption className="mt-2 px-1 font-mono text-xs text-white/50">{g.caption}</figcaption>
          </figure>
        ))}
      </div>
      )}

      {/* Text */}
      <div className="card p-6 md:p-8 text-left">
        <div className="flex flex-wrap items-baseline gap-3">
          <h3 className="text-2xl md:text-3xl font-semibold">{title}</h3>
          {subtitle && <span className="font-mono text-sm text-cyan-300/80">{subtitle}</span>}
        </div>
        {meta && <p className="mt-1 text-sm text-white/50">{meta}</p>}

        {description && <p className="mt-4 text-white/75 leading-relaxed max-w-3xl">{description}</p>}

        {contributions && contributions.length > 0 && (
          <div className="mt-5">
            <h4 className="font-mono text-xs uppercase tracking-wider text-emerald-300/80 mb-2">
              {contributionsTitle}
            </h4>
            <BulletList items={contributions} />
          </div>
        )}

        {groups.length > 0 && (
        <div className={`mt-5 grid gap-4 ${hasMedia ? "" : "lg:grid-cols-3"}`}>
        {groups.map((g) => (
          <div key={g.title} className="rounded-2xl border border-white/10 bg-black/25 p-4">
            <h4 className="font-semibold mb-2 text-white">{g.title}</h4>
            <BulletList items={g.bullets} />
            {g.stack && g.stack.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {g.stack.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
            )}
          </div>
        ))}
        </div>
        )}

        {bullets.length > 0 && (
        <div className="mt-5">
          {bulletsTitle && (
            <h4 className="font-mono text-xs uppercase tracking-wider text-cyan-300/80 mb-2">
              {bulletsTitle}
            </h4>
          )}
          <div className={hasMedia ? "" : "max-w-4xl"}>
            <BulletList items={bullets} />
          </div>
        </div>
        )}

        {stack.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        )}

        {links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-xl bg-white/5 hover:bg-cyan-500/15 hover:border-cyan-300/40 border border-white/15 px-4 py-2 transition"
              >
                {l.label} →
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
