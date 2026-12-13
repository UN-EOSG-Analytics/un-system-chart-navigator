"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { selectVersion, type VersionSet } from "./registry";

/** Renders the version that `?view=` selects. The static HTML holds the
 * default version (the Suspense fallback); in the browser the chosen one
 * replaces it. */
export function VersionSwitch({
  set,
  views,
}: {
  set: VersionSet;
  views: Record<string, ReactNode>;
}) {
  return (
    <Suspense fallback={views[set.defaultId]}>
      <Selected set={set} views={views} />
    </Suspense>
  );
}

function Selected({
  set,
  views,
}: {
  set: VersionSet;
  views: Record<string, ReactNode>;
}) {
  const id = selectVersion(set, useSearchParams().get("view"));
  return views[id] ?? views[set.defaultId];
}
