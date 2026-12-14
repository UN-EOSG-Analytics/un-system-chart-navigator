"use client";

import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { layoutTransition } from "@/lib/motion";

/**
 * One layout group for the page: when any part re-renders (a section
 * toggles, a search filters), every `layout` element is measured, so the
 * sections and footers below glide instead of jumping.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig transition={layoutTransition} reducedMotion="user">
      <LayoutGroup>{children}</LayoutGroup>
    </MotionConfig>
  );
}

/** A block that moves with the layout above it (the footers) */
export function LayoutFollower({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div layout="position" className={className}>
      {children}
    </motion.div>
  );
}
