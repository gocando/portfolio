import { createContext, useContext, useEffect } from "react";

export type TransitionApi = { go: (to: string) => void };
export const TransitionCtx = createContext<TransitionApi>({ go: () => {} });
export const useTransitionNav = () => useContext(TransitionCtx);

/** Sets the document title for a page. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | Grecia Ocando` : "Grecia Ocando | Profile of Interest";
  }, [title]);
}

/** Becomes true after the first in-site navigation (used to skip effects on the landing page). */
let navigated = false;
export const hasNavigated = () => navigated;
export const markNavigated = () => {
  navigated = true;
};
