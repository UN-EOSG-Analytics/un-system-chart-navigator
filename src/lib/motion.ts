import { type Transition, useReducedMotion } from "motion/react";

/**
 * Layout motion (Motion's `layout` / `layoutId`): when a section expands or
 * collapses, a search or view filters, or "Expand all" is pressed, chips glide
 * to their new places, boxes grow or shrink, and the sections below move with
 * them. `MotionProvider` sets this as the default; under
 * `prefers-reduced-motion` Motion applies layout changes at once.
 */
export const layoutTransition: Transition = {
  duration: 0.32,
  ease: [0.4, 0, 0.2, 1],
};

/** Opacity changes on a chip: the filter hover preview dims it */
export const fadeTransition: Transition = { duration: 0.2, ease: "easeOut" };

/** How a chip a search or view removes leaves (and how it comes back) */
export const chipHidden = { opacity: 0, scale: 0.85 };
export const chipExitTransition: Transition = {
  duration: 0.15,
  ease: "easeOut",
};

/**
 * The exit of a heading, group or section a search or view removes: a quick
 * fade (none under reduced motion, so the change is immediate)
 */
export function usePresenceExit() {
  const reduce = useReducedMotion();
  return reduce ? undefined : { opacity: 0, transition: chipExitTransition };
}

const ident = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * The layout id of a chip: one per entry and organ placement (a body shown
 * under two organs has two chips), the same in the collapsed preview and the
 * expanded section, so a chip glides between them.
 */
export const chipLayoutId = (id: string, organ: string) =>
  `chip-${ident(organ)}-${ident(id)}`;

/**
 * Where to scroll after a section collapses, so its heading (`top`, a
 * viewport y) sits just under the sticky header and controls (`stickyBottom`).
 * A collapse never moves the heading, so its position before the change is
 * where it stays. Null when the heading is already in view.
 */
export function collapseScrollTarget(
  top: number,
  scrollY: number,
  stickyBottom: number,
  gap = 8,
): number | null {
  if (top >= stickyBottom) return null;
  return Math.max(0, scrollY + top - stickyBottom - gap);
}
