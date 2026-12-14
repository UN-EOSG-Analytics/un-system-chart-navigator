import { flushSync } from "react-dom";

/**
 * Smooth layout changes (view, search, expand/collapse) with the View
 * Transitions API: the browser snapshots the page, React applies the change,
 * and named elements (chips, organ sections, the footer) glide from their old
 * place to the new one while removed ones fade and shrink out and new ones fade
 * in (globals.css sets the timing). Where the API is missing, or the reader
 * asks for reduced motion, the change is applied at once.
 */
export function withTransition(update: () => void): void {
  const start =
    typeof document !== "undefined" && "startViewTransition" in document
      ? document.startViewTransition.bind(document)
      : null;
  if (!start || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  start(async () => {
    flushSync(update);
    // Updates scheduled by effects of that render (a section following
    // "Expand all") land before the new snapshot is taken
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

const ident = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * The view-transition name of a chip: one per entry and organ placement (a
 * body shown under two organs has two chips), the same in the collapsed
 * preview and the expanded section, so a chip glides between them.
 */
export const chipTransitionName = (id: string, organ: string) =>
  `chip-${ident(organ)}-${ident(id)}`;

/** The view-transition name of an organ section. */
export const organTransitionName = (organ: string) => `organ-${ident(organ)}`;
