import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, type LinkProps } from "react-router";
import { prefersReducedMotion } from "./motion";
import { markNavigated, TransitionCtx, useTransitionNav } from "./transitionContext";

/**
 * Page transitions: a short terminal overlay types "> accessing /cases ..."
 * while the route changes underneath, then fades. Reduced motion: plain navigation.
 */
const TYPE_MS = 260;
const HOLD_MS = 160;
const FADE_MS = 180;


export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [line, setLine] = useState<string | null>(null);
  const [fading, setFading] = useState(false);
  const timers = useRef<number[]>([]);
  const busy = useRef(false);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clear, []);

  const go = useCallback(
    (to: string) => {
      markNavigated();
      if (prefersReducedMotion()) {
        navigate(to);
        return;
      }
      if (busy.current) return;
      busy.current = true;
      clear();
      const text = `> accessing ${to === "/" ? "/profile" : to} ...`;
      setFading(false);
      setLine("");
      const step = TYPE_MS / text.length;
      for (let i = 1; i <= text.length; i++) {
        timers.current.push(window.setTimeout(() => setLine(text.slice(0, i)), step * i));
      }
      timers.current.push(
        window.setTimeout(() => {
          navigate(to);
          setFading(true);
        }, TYPE_MS + HOLD_MS)
      );
      timers.current.push(
        window.setTimeout(() => {
          setLine(null);
          setFading(false);
          busy.current = false;
        }, TYPE_MS + HOLD_MS + FADE_MS)
      );
    },
    [navigate]
  );

  return (
    <TransitionCtx.Provider value={{ go }}>
      {children}
      {line !== null && (
        <div
          aria-hidden
          className="fixed inset-0 z-[110] grid place-items-center bg-[#03070d]/96"
          style={{ opacity: fading ? 0 : 1, transition: `opacity ${FADE_MS}ms ease` }}
        >
          <div className="boot-grid absolute inset-0" />
          <p className="relative font-mono text-sm md:text-base text-cyan-300/90">
            {line}
            <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-cyan-300/80 boot-caret" />
          </p>
        </div>
      )}
    </TransitionCtx.Provider>
  );
}


/** Link that plays the access transition. Modifier-clicks behave like normal links. */
export function FileLink({ to, onClick, ...rest }: LinkProps & { to: string }) {
  const { go } = useTransitionNav();
  const { pathname } = useLocation();
  return (
    <Link
      to={to}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (to === pathname) return;
        go(to);
      }}
    />
  );
}
