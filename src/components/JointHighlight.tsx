"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { entityChip, jointConnector } from "@/lib/styles";

/**
 * A body the chart joins to two principal organs (PBC, HLPF) is shown once,
 * in a box of its own between them (`JointBodyBox`), in the colours of both
 * organs, as on the published Chart. As the Chart's connecting lines do, a
 * line joins its chip to the tiles of its organs while the chip is hovered
 * or focused, and those tiles are marked.
 */
type Active = { id: string; organs: string[] } | null;

const JointHighlightContext = createContext<{
  active: Active;
  setActive: (active: Active) => void;
}>({ active: null, setActive: () => {} });

export function JointHighlightProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [active, setActive] = useState<Active>(null);
  const value = useMemo(() => ({ active, setActive }), [active]);
  return (
    <JointHighlightContext.Provider value={value}>
      {children}
      {active && <JointConnector id={active.id} organs={active.organs} />}
    </JointHighlightContext.Provider>
  );
}

/** Whether the tile of `organ` is an organ of the hovered body. */
export function useJointTarget(organ: string): boolean {
  const { active } = useContext(JointHighlightContext);
  return !!active && active.organs.includes(organ);
}

/**
 * The chip of a body joined to two organs: hovering or focusing it draws the
 * lines to its organs' tiles (`organs`).
 */
export function JointPlacement({
  id,
  organs,
  children,
}: {
  id: string;
  organs: string[];
  children: React.ReactNode;
}) {
  const { setActive } = useContext(JointHighlightContext);
  const enter = () => setActive({ id, organs });
  const leave = () => setActive(null);
  // A chip that leaves (a section collapses, a search or view removes it)
  // takes its line and the tile's mark with it
  useEffect(() => () => setActive(null), [setActive]);
  return (
    // `layout`: it moves with the box around it
    <motion.span
      layout
      className={entityChip.jointWrapper}
      data-joint={id}
      onMouseEnter={enter}
      onMouseLeave={leave}
      // Keyboard focus only: focus coming back to the chip when its sidebar
      // closes after a click draws no line
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches(":focus-visible")) enter();
      }}
      onBlur={leave}
    >
      {children}
    </motion.span>
  );
}

type Point = { x: number; y: number };

/**
 * A curved line from the hovered or focused chip to the tile of each of its
 * organs, drawn over the page (fixed, under the header and the
 * controls row, not clickable). The positions are read every frame while it
 * is shown, so the line follows scrolling and layout motion.
 */
function JointConnector({ id, organs }: { id: string; organs: string[] }) {
  const [lines, setLines] = useState<[Point, Point][]>([]);
  useEffect(() => {
    let frame = 0;
    let last = "";
    const measure = () => {
      const chip = document
        .querySelector<HTMLElement>(`[data-joint="${CSS.escape(id)}"]`)
        ?.getBoundingClientRect();
      const next: [Point, Point][] = [];
      if (chip && chip.width > 0)
        for (const organ of organs) {
          const tile = document
            .querySelector<HTMLElement>(
              `[data-organ-tile="${CSS.escape(organ)}"]`,
            )
            ?.getBoundingClientRect();
          if (!tile || tile.width === 0) continue;
          const below = tile.top >= chip.bottom;
          const a = {
            x: chip.left + chip.width / 2,
            y: below ? chip.bottom : chip.top,
          };
          // The tile's nearest edge, as close under the chip as it reaches
          const x = Math.min(
            Math.max(a.x, tile.left + 12),
            Math.max(tile.left + 12, tile.right - 12),
          );
          next.push([a, { x, y: below ? tile.top : tile.bottom }]);
        }
      const key = JSON.stringify(next);
      if (key !== last) {
        last = key;
        setLines(next);
      }
      frame = requestAnimationFrame(measure);
    };
    measure();
    return () => cancelAnimationFrame(frame);
  }, [id, organs]);

  if (lines.length === 0) return null;
  return (
    <svg
      className={jointConnector.svg}
      aria-hidden="true"
      data-joint-connector={id}
    >
      {lines.map(([a, b]) => {
        const bend = Math.max(24, Math.abs(b.y - a.y) / 3);
        const dir = b.y >= a.y ? 1 : -1;
        const d = `M ${a.x} ${a.y} C ${a.x} ${a.y + dir * bend}, ${b.x} ${b.y - dir * bend}, ${b.x} ${b.y}`;
        return (
          <g key={`${b.x},${b.y}`}>
            <motion.path
              d={d}
              className={jointConnector.line}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            />
            <circle cx={a.x} cy={a.y} r={3} className={jointConnector.dot} />
            <circle cx={b.x} cy={b.y} r={3} className={jointConnector.dot} />
          </g>
        );
      })}
    </svg>
  );
}
