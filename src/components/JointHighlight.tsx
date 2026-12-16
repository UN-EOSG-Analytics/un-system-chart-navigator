"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { motion } from "motion/react";
import { cn, createEntitySlug } from "@/lib/utils";
import { entityChip, jointConnector } from "@/lib/styles";
import { useOpenEntitySlug } from "@/lib/useOpenEntity";

/**
 * Linked highlight of a body shown under two principal organs (PBC, HLPF):
 * while either of its chips is hovered or focused, or its sidebar is open,
 * every placement of it lights up together. While a chip is hovered or
 * focused, a line also joins the placements (`JointConnector`).
 */
const JointHighlightContext = createContext<{
  active: string | null;
  setActive: (id: string | null) => void;
}>({ active: null, setActive: () => {} });

export function JointHighlightProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <JointHighlightContext.Provider value={{ active, setActive }}>
      {children}
      {active && <JointConnector id={active} />}
    </JointHighlightContext.Provider>
  );
}

/** Highlight state and handlers for the placements of one body. */
export function useJointHighlight(id: string) {
  const { active, setActive } = useContext(JointHighlightContext);
  const openSlug = useOpenEntitySlug();
  const on =
    active === id || (openSlug !== null && openSlug === createEntitySlug(id));
  const enter = () => setActive(id);
  const leave = () => setActive(null);
  return {
    on,
    handlers: {
      onMouseEnter: enter,
      onMouseLeave: leave,
      onFocus: enter,
      onBlur: leave,
    },
  };
}

/**
 * One placement of a body shown under two principal organs: its chip, lit
 * together with the other placement(s) by `useJointHighlight`.
 */
export function JointPlacement({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const { on, handlers } = useJointHighlight(id);
  return (
    // `layout`: its ring keeps its shape while the box around it grows
    <motion.span
      layout
      className={cn(entityChip.jointWrapper, on && entityChip.jointLinked)}
      data-joint={id}
      data-joint-linked={on ? "" : undefined}
      {...handlers}
    >
      {children}
    </motion.span>
  );
}

type Point = { x: number; y: number };

/**
 * A curved line between the placements of the hovered or focused body, drawn
 * over the page (fixed, under the header and the controls row, not
 * clickable). The positions are read every frame while it is shown, so the
 * line follows scrolling and layout motion.
 */
function JointConnector({ id }: { id: string }) {
  const [ends, setEnds] = useState<[Point, Point] | null>(null);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const boxes = [
        ...document.querySelectorAll<HTMLElement>(
          `[data-joint="${CSS.escape(id)}"]`,
        ),
      ]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0)
        .sort((a, b) => a.top - b.top || a.left - b.left);
      if (boxes.length < 2) setEnds(null);
      else {
        const [a, b] = [boxes[0], boxes[boxes.length - 1]];
        // From the lower edge of the first to the upper edge of the last; side
        // by side (one row), from edge to facing edge
        const sameRow = b.top < a.bottom;
        const next: [Point, Point] = sameRow
          ? [
              { x: a.right, y: a.top + a.height / 2 },
              { x: b.left, y: b.top + b.height / 2 },
            ]
          : [
              { x: a.left + a.width / 2, y: a.bottom },
              { x: b.left + b.width / 2, y: b.top },
            ];
        setEnds((prev) =>
          prev &&
          prev[0].x === next[0].x &&
          prev[0].y === next[0].y &&
          prev[1].x === next[1].x &&
          prev[1].y === next[1].y
            ? prev
            : next,
        );
      }
      frame = requestAnimationFrame(measure);
    };
    measure();
    return () => cancelAnimationFrame(frame);
  }, [id]);

  if (!ends) return null;
  const [a, b] = ends;
  const bend = Math.max(24, Math.abs(b.y - a.y) / 3);
  const d =
    b.y - a.y < 1
      ? `M ${a.x} ${a.y} L ${b.x} ${b.y}`
      : `M ${a.x} ${a.y} C ${a.x} ${a.y + bend}, ${b.x} ${b.y - bend}, ${b.x} ${b.y}`;
  return (
    <svg
      className={jointConnector.svg}
      aria-hidden="true"
      data-joint-connector={id}
    >
      <motion.path
        d={d}
        className={jointConnector.line}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      />
      <circle cx={a.x} cy={a.y} r={3} className={jointConnector.dot} />
      <circle cx={b.x} cy={b.y} r={3} className={jointConnector.dot} />
    </svg>
  );
}
