"use client";

import { SiteHeader, type NavItem } from "@un-eosg/ui/components/site-header";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { featureFlags, siteChrome } from "@/lib/constants";
import { appHeader } from "@/lib/styles";

const navItems: NavItem[] = [
  ...siteChrome.nav,
  ...(featureFlags.contribute ? [siteChrome.contribute] : []),
];

/**
 * The site header: the shared `SiteHeader` of @un-eosg/ui (emblem, wordmark,
 * badge, About link; a menu below 1024 px), fixed above the page.
 */
export default function Header() {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  // Keep --header-h (globals.css) equal to the header's height, so the
  // controls row and the pages start right under it at every width
  useEffect(() => {
    const header = ref.current?.querySelector("header");
    if (!header) return;
    const root = document.documentElement;
    const sync = () =>
      root.style.setProperty("--header-h", `${header.offsetHeight}px`);
    const observer = new ResizeObserver(sync);
    observer.observe(header);
    sync();
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="contents" data-site-header="">
      <SiteHeader
        brand={siteChrome.brand}
        descriptor={siteChrome.descriptor}
        badge={siteChrome.badge}
        homeLabel={siteChrome.homeLabel}
        mobileMenuLabel={siteChrome.menuLabel}
        navItems={navItems}
        activeHref={pathname}
        currentHref={pathname}
        // Opaque, as the controls row below it: one white surface, not a
        // see-through bar over an opaque one
        transparency="none"
        className={appHeader.bar}
        containerClassName={appHeader.inner}
      />
    </div>
  );
}
