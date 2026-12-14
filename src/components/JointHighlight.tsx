"use client";

import { useSearchParams } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { cn, createEntitySlug } from "@/lib/utils";
import { entityChip } from "@/lib/styles";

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
  const openSlug = useSearchParams().get("entity");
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
 * One placement of a body shown under two principal organs: its chip and the
 * caption, identical in each placement; lit together with the other
 * placement(s) by `useJointHighlight`.
 */
export function JointPlacement({
  id,
  caption,
  children,
}: {
  id: string;
  /** Omitted in a collapsed section's compact preview */
  caption?: string;
  children: React.ReactNode;
}) {
  const { on, handlers } = useJointHighlight(id);
  return (
    <span
      className={cn(
        entityChip.jointWrapper,
        caption && "pr-2",
        on && entityChip.jointLinked,
      )}
      data-joint={id}
      data-joint-linked={on ? "" : undefined}
      {...handlers}
    >
      {children}
      {caption && (
        <span
          className={entityChip.jointCaption}
          aria-hidden="true"
          data-joint-caption
        >
          {caption}
        </span>
      )}
    </span>
  );
}
