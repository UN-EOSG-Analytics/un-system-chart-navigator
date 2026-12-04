"use client";

import { Src } from "@/components/look/SourceOverlay";
import { acrossSites } from "@/lib/styles";
import { noLinkSentence, sisterLinks } from "@/lib/sisterSites";
import type { Entity } from "@/types/entity";
import { ArrowUpRight } from "lucide-react";

/** "Across the sites": the same organization on Open UN, UN Results and the
 * Mandate Registry, only where that site publishes the code (or a total
 * that contains the entity, labelled as such). */
export default function AcrossSites({ entity }: { entity: Entity }) {
  const links = sisterLinks(entity);
  return (
    <div className={acrossSites.wrapper}>
      {links.length === 0 ? (
        <Src
          kind="agent"
          from="components/AcrossSites.tsx"
          note="No code, alias or rollup match in src/data/sister-sites.json; sentence by type (lib/sisterSites.ts noLinkSentence)"
          as="p"
          className={acrossSites.none}
        >
          {noLinkSentence(entity)}
        </Src>
      ) : (
        <ul className="space-y-0.5">
          {links.map((link) => (
            <li key={link.site}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={acrossSites.item}
                data-src-kind="data"
                data-src-from={link.from}
                data-src-note={
                  link.rollup
                    ? "Rollup: the entity has no own code; the link goes to the site's total that contains its type (lib/sisterSites.ts OPEN_ROLLUPS)."
                    : "Link shown because the code (or its alias in lib/sisterSites.ts) is in the site's published list (scripts/prepare-sister-sites.mjs)."
                }
              >
                <ArrowUpRight
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-[#00699b]"
                />
                <span className="flex flex-col">
                  <span className={acrossSites.site}>{link.siteName}</span>
                  <span className={acrossSites.label}>{link.label}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
