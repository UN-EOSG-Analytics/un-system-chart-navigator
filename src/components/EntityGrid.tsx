"use client";

import {
  principalOrganConfigs,
  defaultShowReviewBorders,
  organGroups,
} from "@/lib/constants";
import { getAllEntities, searchEntities } from "@/lib/entities";
import { Entity } from "@/types/entity";
import {
  createEntitySlug,
  naturalCompareEntities,
  normalizePrincipalOrgan,
} from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import FilterControls from "./FilterControls";
import { layout } from "@/lib/styles";
import PrincipalOrganSection from "./SectionPrincipalOrgan";
import { FilterPreviewContext, FilterStatus } from "./Filters";
import { JointHighlightProvider } from "./JointHighlight";
import {
  type FilterKey,
  matchesShow,
  readShow,
  type Show,
  showParams,
} from "@/lib/filters";

function buildFilterUrl(
  searchQuery: string,
  currentEntityParam: string | null,
  show: Show,
  allExpanded?: boolean | undefined,
): string {
  const parts: string[] = [];
  if (currentEntityParam)
    parts.push(`entity=${encodeURIComponent(currentEntityParam)}`);
  if (searchQuery.trim())
    parts.push(`q=${encodeURIComponent(searchQuery.trim())}`);
  parts.push(...showParams(show));
  if (allExpanded === true) parts.push("expand=true");
  return parts.length > 0 ? `/?${parts.join("&")}` : "/";
}

export default function EntitiesGrid() {
  const entities = getAllEntities();
  const router = useRouter();

  // State starts at the server-rendered defaults; URL params are applied after
  // mount so the first client render matches the static HTML (no hydration mismatch).
  const [searchQuery, setSearchQuery] = useState<string>("");
  // The view (`?show=staff|ceb`) and the one previewed (hover/focus)
  const [show, setShow] = useState<Show>(null);
  const [preview, setPreview] = useState<FilterKey | null>(null);
  const [showReviewBorders, setShowReviewBorders] = useState<boolean>(
    defaultShowReviewBorders,
  );
  const [allExpanded, setAllExpanded] = useState<boolean | undefined>(
    undefined,
  );
  const [hydrated, setHydrated] = useState(false);

  // Read URL params once, after hydration
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // Deliberate post-hydration sync: the static export has no request URL, so
    // params can only be read here, after the first client render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchQuery(params.get("q") || "");
    setShow(readShow(params));
    setAllExpanded(params.get("expand") === "true" ? true : undefined);
    setHydrated(true);
  }, []);

  // Debounce timer for URL updates
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const allExpandedRef = useRef(allExpanded);
  useEffect(() => {
    allExpandedRef.current = allExpanded;
  }, [allExpanded]);

  // The latest view, for the debounced search URL write
  const showRef = useRef<Show>(null);
  useEffect(() => {
    showRef.current = show;
  }, [show]);

  const updateUrl = useCallback((query: string) => {
    const newUrl = buildFilterUrl(
      query,
      null,
      showRef.current,
      allExpandedRef.current,
    );
    window.history.replaceState(null, "", newUrl);
  }, []);

  const debouncedUpdateUrl = useCallback(
    (query: string) => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => updateUrl(query), 800);
    },
    [updateUrl],
  );

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams(window.location.search);
    const newUrl = buildFilterUrl(
      searchQuery,
      params.get("entity"),
      readShow(params),
      allExpanded,
    );
    window.history.replaceState(null, "", newUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allExpanded, hydrated]);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setSearchQuery(params.get("q") || "");
      setShow(readShow(params));
      setAllExpanded(params.get("expand") === "true" ? true : undefined);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Add keyboard shortcut to toggle review borders
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const tagName = target.tagName.toLowerCase();
      if (
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select" ||
        tagName === "button" ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.key.toLowerCase() === "r") {
        setShowReviewBorders((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  const handleShowChange = (next: Show) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    showRef.current = next;
    // Entries leave and the rest move up smoothly (Motion layout animations)
    setShow(next);
    setPreview(null);
    window.history.replaceState(
      null,
      "",
      buildFilterUrl(searchQuery, null, next, allExpanded),
    );
  };

  const handleSearchChange = (query: string) => {
    // A search that starts while the results would be off screen (a phone
    // with its keyboard up) brings them under the search field
    if (query.trim() && !searchQuery.trim())
      scrollResultsIntoView.current = true;
    setSearchQuery(query);
    debouncedUpdateUrl(query);
  };

  // After the results render: if the first one is below the screen, scroll
  // the controls row up to its sticky place under the header, so the results
  // follow directly below the search field. Once per search.
  const scrollResultsIntoView = useRef(false);
  useEffect(() => {
    if (!scrollResultsIntoView.current) return;
    scrollResultsIntoView.current = false;
    const frame = requestAnimationFrame(() => {
      const bar = document.querySelector("[data-controls-bar]");
      const first = [
        ...document.querySelectorAll<HTMLElement>(
          "button[aria-label^='View details for']",
        ),
      ].find((el) => el.offsetParent !== null);
      if (!bar || !first) return;
      if (first.getBoundingClientRect().bottom <= window.innerHeight) return;
      const stickyTop = parseFloat(getComputedStyle(bar).top) || 0;
      const delta = bar.getBoundingClientRect().top - stickyTop;
      if (delta <= 0) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollBy({ top: delta, behavior: reduce ? "auto" : "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [searchQuery]);

  const handleEntityClick = (entitySlug: string) => {
    // Cancel any pending debounced URL update — it would strip ?entity= from the URL
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const currentFilterUrl = buildFilterUrl(
      searchQuery,
      null,
      show,
      allExpanded,
    );
    sessionStorage.setItem("entityModalReturnUrl", currentFilterUrl);

    // Navigate to the entity URL; the view goes with it, so the sidebar
    // shows its sourced lines
    router.replace(buildFilterUrl("", entitySlug, show, allExpanded), {
      scroll: false,
    });
  };

  const handleReset = () => {
    setSearchQuery("");
    router.replace(buildFilterUrl("", null, show, allExpanded), {
      scroll: false,
    });
  };

  // A selected view removes the entries outside it (chips, list cards)
  const visibleEntities = (
    searchQuery.trim() ? searchEntities(searchQuery) : entities
  )
    .filter((entity) => matchesShow(entity.entity, show))
    .sort((a: Entity, b: Entity) => {
      // Sort by principal organ order, then alphabetically
      const aNormalized = normalizePrincipalOrgan(a.un_principal_organ);
      const bNormalized = normalizePrincipalOrgan(b.un_principal_organ);

      // Get primary organ for each entity (first one if array)
      const aOrgan = aNormalized?.[0] || "Other";
      const bOrgan = bNormalized?.[0] || "Other";

      if (aOrgan !== bOrgan) {
        const aConfig = principalOrganConfigs[aOrgan || ""];
        const bConfig = principalOrganConfigs[bOrgan || ""];
        const orderA = aConfig?.order ?? 999;
        const orderB = bConfig?.order ?? 999;
        return orderA - orderB;
      }

      // Within the same organ, sort alphabetically but put "Other" at the end
      const aIsOther = a.entity === "Other";
      const bIsOther = b.entity === "Other";
      if (aIsOther && !bIsOther) return 1;
      if (!aIsOther && bIsOther) return -1;
      return naturalCompareEntities(a.entity, b.entity);
    });

  // Group entities by principal organ
  // When filtering, entities appear only in their filtered organ(s)
  // When showing all, entities with multiple organs appear in each organ's group
  const groupedEntities = visibleEntities.reduce(
    (acc: Record<string, Entity[]>, entity: Entity) => {
      const normalized = normalizePrincipalOrgan(entity.un_principal_organ);

      if (!normalized || normalized.length === 0) {
        // No principal organ - add to "Other"
        if (!acc["Other"]) {
          acc["Other"] = [];
        }
        acc["Other"].push(entity);
      } else {
        normalized.forEach((organ) => {
          if (!acc[organ]) acc[organ] = [];
          acc[organ].push(entity);
        });
      }

      return acc;
    },
    {},
  );

  const sortedGroupKeys = (() => {
    // While searching, organs with no match are left out; with a view only,
    // every organ keeps its title
    const isSearchActive = searchQuery.trim() !== "";
    const allOrgans = Object.keys(principalOrganConfigs);
    const organsWithEntities = Object.keys(groupedEntities);
    const keys = isSearchActive
      ? organsWithEntities
      : Array.from(new Set([...allOrgans, ...organsWithEntities]));
    return keys.sort((a, b) => {
      const orderA = principalOrganConfigs[a]?.order ?? 999;
      const orderB = principalOrganConfigs[b]?.order ?? 999;
      return orderA - orderB;
    });
  })();

  return (
    <div className="w-full">
      <FilterControls
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchEnter={() => {
          if (visibleEntities.length === 1) {
            handleEntityClick(createEntitySlug(visibleEntities[0].entity));
          }
        }}
        onReset={handleReset}
        show={show}
        onShowChange={handleShowChange}
        onFilterPreview={setPreview}
        allExpanded={allExpanded}
        onToggleExpandAll={() => setAllExpanded((prev) => prev !== true)}
      />

      <FilterStatus
        show={show}
        shown={visibleEntities.length}
        total={entities.length}
      />

      {visibleEntities.length === 0 ? (
        <div className={layout.emptyState}>
          <p className={layout.emptyStateText}>
            No entities match the current filters.
          </p>
        </div>
      ) : (
        <FilterPreviewContext.Provider
          value={preview && preview !== show ? preview : null}
        >
          <JointHighlightProvider>
            {/* As on the published Chart: the six principal organs, then
                the organizations outside them */}
            <div className={layout.groups}>
              {(["organs", "other"] as const).map((group) => {
                const keys = sortedGroupKeys.filter(
                  (key) =>
                    (principalOrganConfigs[key]?.principalOrgan === true) ===
                    (group === "organs"),
                );
                if (keys.length === 0) return null;
                const headingId = `group-${group}`;
                return (
                  <section key={group} aria-labelledby={headingId}>
                    <p id={headingId} className={layout.groupHeading}>
                      {organGroups[group].heading}
                    </p>
                    <p className={layout.groupNote}>
                      {organGroups[group].note}
                    </p>
                    <div className={layout.organSectionSpacing}>
                      <AnimatePresence mode="popLayout" initial={false}>
                        {keys.map((groupKey) => (
                          <PrincipalOrganSection
                            key={groupKey}
                            groupKey={groupKey}
                            entities={groupedEntities[groupKey] || []}
                            onEntityClick={handleEntityClick}
                            showReviewBorders={showReviewBorders}
                            forceExpanded={allExpanded}
                            show={show}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  </section>
                );
              })}
            </div>
          </JointHighlightProvider>
        </FilterPreviewContext.Provider>
      )}
    </div>
  );
}
