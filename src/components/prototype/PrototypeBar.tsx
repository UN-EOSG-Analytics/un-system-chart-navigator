"use client";

import { SourcesToggle } from "@/components/look/SourceOverlay";
import { prototypeBar } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { FlaskConical } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useSyncExternalStore } from "react";
import { homeVersions, selectVersion, versionHref } from "./registry";

/** The small prototype switch: a dark strip above the site header with one
 * link per version and the Sources toggle. Tooling, not page design. Only
 * on the home page (the chart). */
export function PrototypeBar() {
  const onHome = usePathname() === "/";
  return (
    <nav
      aria-label="Prototype versions"
      className={prototypeBar.bar}
      data-src-ignore=""
    >
      <div className={prototypeBar.inner}>
        <p className={prototypeBar.tag}>
          <FlaskConical aria-hidden className="size-3.5" />
          <span className="sr-only sm:not-sr-only">Prototype</span>
        </p>
        {/* The version links scroll on small screens; the fade at the
            right edge shows that there is more. Sources stays visible. */}
        <div className={prototypeBar.scroller}>
          {onHome && (
            <Suspense fallback={<Links active={homeVersions.defaultId} />}>
              <ActiveLinks />
            </Suspense>
          )}
        </div>
        <SourcesToggle className={cn(prototypeBar.link, "shrink-0")} />
      </div>
    </nav>
  );
}

function ActiveLinks() {
  const params = useSearchParams();
  return <Links active={selectVersion(homeVersions, params.get("view"))} />;
}

function Links({ active }: { active: string }) {
  // The Sources flag changes with history.replaceState (no navigation), so
  // subscribe to its event as well.
  const sources = useSyncExternalStore(
    subscribeSources,
    readSources,
    () => false,
  );
  return homeVersions.options.map((option) => (
    <Link
      key={option.id}
      href={versionHref(homeVersions, option.id, sources)}
      scroll={false}
      title={option.description}
      aria-current={option.id === active ? "page" : undefined}
      className={cn(
        prototypeBar.link,
        option.id === active && prototypeBar.linkActive,
      )}
    >
      {option.label}
    </Link>
  ));
}

function subscribeSources(onChange: () => void) {
  window.addEventListener("sources-change", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("sources-change", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const readSources = () =>
  new URLSearchParams(window.location.search).get("sources") === "1";
