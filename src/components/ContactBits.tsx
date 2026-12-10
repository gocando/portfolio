import { useRef, useState } from "react";
import { Icon } from "./icons";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      /* clipboard blocked: the address is still visible to copy by hand */
    } finally {
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    }
  };
  return (
    <div className="inline-flex items-center gap-2 sm:gap-3 max-w-full">
      <a
        href={`mailto:${email}`}
        className="font-display text-xl sm:text-2xl md:text-[28px] font-medium text-white hover:text-cyan-200 transition-colors break-all"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Email copied" : "Copy email address"}
        title={copied ? "Copied" : "Copy email"}
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition-colors ${
          copied
            ? "border-emerald-400/50 text-emerald-300"
            : "border-white/[0.1] text-white/55 hover:border-cyan-400/50 hover:text-cyan-200"
        }`}
      >
        {copied ? Icon.check : Icon.copy}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </div>
  );
}

