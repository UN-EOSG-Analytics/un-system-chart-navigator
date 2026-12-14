"use client";

import { createContext, useContext, useState } from "react";
import { motion } from "motion/react";
import { cn, createEntitySlug } from "@/lib/utils";
import { entityChip } from "@/lib/styles";
import { useOpenEntitySlug } from "@/lib/useOpenEntity";

/**
 * Linked highlight of a body shown under two principal organs (PBC, HLPF):
 * while either of its chips is hovered or focused, or its sidebar is open,
 * every placement of it lights up together.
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
