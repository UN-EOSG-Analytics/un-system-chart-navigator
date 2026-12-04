"use client";

import { Src } from "@/components/look/SourceOverlay";
import { acrossSites } from "@/lib/styles";
import { sisterLinks } from "@/lib/sisterSites";
import { ArrowUpRight } from "lucide-react";

/** "Across the sites": the same organization on Open UN, UN Results and the
 * Mandate Registry, only where that site publishes the code. */
export default function AcrossSites({ code }: { code: string }) {
  const links = sisterLinks(code);
  return (
    <div className={acrossSites.wrapper}>
      {links.length === 0 ? (
        <Src
          kind="agent"
          from="components/AcrossSites.tsx"
          note="No code match in src/data/sister-sites.json"
          as="p"
          className={acrossSites.none}
        >
          The sister sites have no page for this entity. Open UN and UN Results
          cover the organizations that report to the Chief Executives Board.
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
                data-src-note="Link shown because the code is in the site's published list (scripts/prepare-sister-sites.mjs)."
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
