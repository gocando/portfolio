import { useLocation } from "react-router";
import { FileLink } from "../lib/transition";
import { usePageTitle } from "../lib/transitionContext";

export default function NotFound() {
  usePageTitle("File not found");
  const { pathname } = useLocation();
  return (
    <section className="mx-auto flex min-h-[70svh] max-w-3xl flex-col justify-center px-5 sm:px-8">
      <p className="font-mono text-[11px] tracking-[0.22em] text-rose-400">● ERROR 404 · ACCESS DENIED</p>
      <h1 className="mt-4 font-display text-6xl font-semibold uppercase leading-none text-white md:text-8xl">File not found</h1>
      <p className="mt-4 font-mono text-sm text-white/60">
        &gt; no record at <span className="text-cyan-300">{pathname}</span>
      </p>
      <div className="mt-8 flex flex-wrap gap-3 font-mono text-[12px] tracking-[0.14em]">
        <FileLink to="/" className="btn-ops btn-ops-primary">
          RETURN TO PROFILE
        </FileLink>
        <FileLink to="/cases" className="btn-ops">
          OPEN CASE FILES
        </FileLink>
      </div>
    </section>
  );
}
