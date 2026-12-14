"use client";

import { useSearchParams } from "next/navigation";
import { resolveEntityAlias } from "@/lib/entityAliases";

/**
 * Canonical slug of the entity whose sidebar is open (`?entity=`), or null.
 * Aliases resolve as in EntityModalHandler, so the chip that is lit is the
 * entity the sidebar shows.
 */
export function useOpenEntitySlug(): string | null {
  const slug = useSearchParams().get("entity");
  return slug ? resolveEntityAlias(slug).toLowerCase() : null;
}
