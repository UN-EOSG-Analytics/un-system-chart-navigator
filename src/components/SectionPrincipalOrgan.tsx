"use client";

import {
  chipLayoutId,
  collapseScrollTarget,
  usePresenceExit,
} from "@/lib/motion";
import {
  affiliatedEntities,
  categoryOverrideForOrgan,
  categoryOrderByPrincipalOrgan,
  chipDisplayNames,
  hideCategoryForOrgan,
  principalOrganConfigs,
  principalOrganSlugs,
  sortLastEntities,
} from "@/lib/constants";
import {
  cn,
  createEntitySlug,
  getCategoryFootnote,
  getHiddenHeadingFootnotes,
  getSectionHeadingFootnote,
  getCssColorVar,
  getCssColorVarDark,
  getJointOrgans,
  getSortedCategories,
  naturalCompareEntities,
  normalizePrincipalOrgan,
  ordinalSortKey,
} from "@/lib/utils";
import { Entity } from "@/types/entity";
import { Maximize2, Minimize2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { KeyboardEvent, MouseEvent, useContext, useRef, useState } from "react";
import {
  getHeadingListPage,
  getOrganDetailsId,
  getOrganDetailsSlug,
  isShownOnMobile,
} from "@/lib/entities";
import HeadingDetailsButton from "./HeadingDetailsButton";
import Footnote from "./Footnote";
import CategorySection from "./SectionCategory";
import ExternalLink from "./ExternalLink";
import EntityTooltip from "./EntityTooltip";
import {
  ChipButton,
  ChipLabel,
  ChipRow,
  getClusterShape,
  groupClusters,
} from "./EntitiesContainer";
import { useOpenEntitySlug } from "@/lib/useOpenEntity";
import { FilterPreviewContext, useDimmed } from "./Filters";
import { matchesFilter, type Show } from "@/lib/filters";
import { JointPlacement, useJointTarget } from "./JointHighlight";
import { entityChip, headingDetails, organSection } from "@/lib/styles";

interface PrincipalOrganSectionProps {
  groupKey: string;
  entities: Entity[];
  onEntityClick: (entitySlug: string) => void;
  showReviewBorders?: boolean;
  /** Expand all / Collapse all; sections start in this state */
  forceExpanded: boolean;
  /** The selected view (With staff, CEB members), or null for all */
  show?: Show;
}

export default function PrincipalOrganSection({
  groupKey,
  entities,
  onEntityClick,
  showReviewBorders = false,
  forceExpanded,
  show = null,
}: PrincipalOrganSectionProps) {
  const organConfig = principalOrganConfigs[groupKey];
  const groupLabel = organConfig?.label || groupKey;
  const organBgColor = organConfig?.bgColor || "bg-gray-300";
  const organTextColor = organConfig?.textColor || "text-black";
  const sectionHeading = organConfig?.sectionHeading || null;
  const sectionHeadingLink = organConfig?.sectionHeadingLink || null;
  // Headings whose link lists bodies open the sidebar (headingListPages)
  const titleListPage = getHeadingListPage(groupKey, "organ");
  const sectionListPage = getHeadingListPage(groupKey, "section");
  const borderColor = organConfig?.borderColor
    ? getCssColorVar(organConfig.borderColor)
    : getCssColorVarDark(organBgColor);

  // Check if this organ should skip the category layer entirely (from config)
  const skipCategoryLayer = organConfig?.skipCategoryLayer === true;
  const noCollapse = organConfig?.noCollapse === true;
  const smallCategoryHeaders = organConfig?.smallCategoryHeaders === true;
  // An organ left with no items (a checked filter removed them all) shows only
  // its title, as the heading-only organs do: no box, no collapse control
  const headingOnly =
    organConfig?.headingOnly === true || entities.length === 0;
  const [isExpanded, setIsExpanded] = useState(forceExpanded);

  // "Expand all" / "Collapse all": followed in the same render (not in an
  // effect), so every section changes in one commit and glides together
  const [lastForceExpanded, setLastForceExpanded] = useState(forceExpanded);
  if (forceExpanded !== lastForceExpanded) {
    setLastForceExpanded(forceExpanded);
    setIsExpanded(forceExpanded);
  }
  const reduceMotion = useReducedMotion();
  const exit = usePresenceExit();
  const headingRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const contentId = `principal-organ-${principalOrganSlugs[groupKey] || groupKey.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  // Check if categories are defined for this organ
  const hasDefinedCategories =
    !skipCategoryLayer &&
    categoryOrderByPrincipalOrgan[groupKey] !== undefined &&
    Object.keys(categoryOrderByPrincipalOrgan[groupKey]).length > 0;

  // Group entities by category (only if not skipping category layer)
  // For dual-organ entities, check if category should be hidden for this organ
  const categorizedEntities = entities.reduce(
    (acc: Record<string, Entity[]>, entity: Entity) => {
      // Check if this entity should hide its category for this organ
      const hideKey = `${entity.entity}|${groupKey}`;
      const shouldHideCategory = hideCategoryForOrgan.has(hideKey);
      const categoryOverride = categoryOverrideForOrgan[hideKey];

      // Use space (fallback) if category should be hidden, otherwise use entity's category
      const category = shouldHideCategory
        ? " "
        : categoryOverride || entity.category || " ";
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(entity);
      return acc;
    },
    {},
  );

  const sortedCategories = getSortedCategories(
    Object.keys(categorizedEntities),
    groupKey,
  );
  // Every entry of the expanded view, list cards and display-only cards
  // included (IRMCT, IBRD/IDA/IFC): A–Z by the label shown, a leading ordinal
  // read as its number (the Main Committees first, 1 to 6), joined chips
  // right after their parent
  const label = (id: string) => ordinalSortKey(chipDisplayNames[id] ?? id);
  const collapsedPreviewEntities = [...entities].sort((left, right) => {
    const leftParent = affiliatedEntities[left.entity]?.parent ?? left.entity;
    const rightParent =
      affiliatedEntities[right.entity]?.parent ?? right.entity;
    if (leftParent !== rightParent)
      return naturalCompareEntities(label(leftParent), label(rightParent));
    const leftChild = affiliatedEntities[left.entity] ? 1 : 0;
    const rightChild = affiliatedEntities[right.entity] ? 1 : 0;
    if (leftChild !== rightChild) return leftChild - rightChild;
    return naturalCompareEntities(left.entity, right.entity);
  });

  // Entities shown in the flat (skipCategoryLayer) chip row, with
  // "sortLastEntities" pinned to the end regardless of alphabetical order.
  // Affiliated entities (WORLD BANK GROUP → IBRD, IDA, IFC) follow their parent.
  const skipLayerEntities = [...entities].sort((left, right) => {
    const leftLast = sortLastEntities.has(left.entity) ? 1 : 0;
    const rightLast = sortLastEntities.has(right.entity) ? 1 : 0;
    if (leftLast !== rightLast) return leftLast - rightLast;
    const leftParent = affiliatedEntities[left.entity]?.parent ?? left.entity;
    const rightParent =
      affiliatedEntities[right.entity]?.parent ?? right.entity;
    if (leftParent !== rightParent)
      return naturalCompareEntities(leftParent, rightParent);
    const leftChild = affiliatedEntities[left.entity] ? 1 : 0;
    const rightChild = affiliatedEntities[right.entity] ? 1 : 0;
    if (leftChild !== rightChild) return leftChild - rightChild;
    return naturalCompareEntities(left.entity, right.entity);
  });

  const isDimmed = useDimmed();
  const preview = useContext(FilterPreviewContext);
  // The other organ of a hovered body joined to two organs (PBC, HLPF)
  const jointTarget = useJointTarget(groupKey);

  const openSlug = useOpenEntitySlug();
  const chipRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Chips glide between the preview row and their sections, and the box
  // grows or shrinks (Motion layout animations). A collapse started from a
  // heading half under the sticky controls brings it back into view.
  const toggleExpanded = () => {
    const collapsing = isExpanded;
    setIsExpanded(!collapsing);
    const heading = headingRef.current;
    const controls = document.querySelector("[data-controls-bar]");
    if (!collapsing || !heading || !controls) return;
    const top = collapseScrollTarget(
      heading.getBoundingClientRect().top,
      window.scrollY,
      controls.getBoundingClientRect().bottom,
    );
    if (top === null) return;
    requestAnimationFrame(() =>
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" }),
    );
  };

  const handleHeadingClick = () => {
    toggleExpanded();
  };

  const handleHeadingKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Keys on a control inside the heading (a heading that opens its list
    // sidebar, a link) belong to that control, not to the section toggle
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleExpanded();
    }
  };

  const stopTogglePropagation = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
  };

  // A principal organ shows its own tile; its box holds its subsidiary
  // bodies. An organ with nothing under it (ICJ, Trusteeship Council, or one
  // a view emptied) is the tile alone. A section that is not an organ is its
  // box alone, titled with its name.
  const isOrgan = organConfig?.principalOrgan === true;
  // A view is about entries. An organ tile stands for the sidebar it opens:
  // the ICJ's data entry, or the organ's own page (the Secretariat's carries
  // the United Nations' CEB membership and its staff; the others none), so
  // under a view (or its preview) the tile is dimmed unless that matches.
  const tileId = getOrganDetailsId(groupKey);
  const tileDimmed =
    tileId !== null &&
    ((show !== null && !matchesFilter(tileId, show)) ||
      (preview !== null && isDimmed(tileId)));
  const hasBox = !isOrgan || !headingOnly;
  const collapsible = !headingOnly && !noCollapse;

  // The organ's (or section's) name, with its footnote marks. It opens the
  // organ's sidebar (no title links out); the tile is marked while it is open
  const detailsSlug = getOrganDetailsSlug(groupKey);
  const detailsOpen = detailsSlug !== null && openSlug === detailsSlug;
  const titleNode = (footnoteFocusable: boolean) => (
    <>
      {detailsSlug ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEntityClick(detailsSlug);
          }}
          aria-label={`View details for ${titleListPage?.entity_long ?? groupLabel}`}
          aria-current={detailsOpen ? "true" : undefined}
          className={cn(headingDetails.button, "font-bold text-black")}
        >
          {groupLabel}
        </button>
      ) : (
        groupLabel
      )}
      {getCategoryFootnote(groupKey) && (
        <Footnote
          footnoteNumbers={getCategoryFootnote(groupKey)!}
          focusable={footnoteFocusable}
        />
      )}
    </>
  );

  const getReviewBorderClass = (entity: Entity) =>
    showReviewBorders && entity.review_needed
      ? "outline-2 outline-red-600"
      : "";

  const getCollapsedChipBackground = (entity: Entity) => {
    const normalizedOrgans = normalizePrincipalOrgan(entity.un_principal_organ);

    if (!normalizedOrgans || normalizedOrgans.length <= 1) {
      // Affiliated entities get a lighter shade of the organ color so they
      // read as subordinate to the parent they sort after.
      if (affiliatedEntities[entity.entity]) {
        return `color-mix(in srgb, ${getCssColorVar(organBgColor)} 55%, white)`;
      }
      return undefined;
    }

    const colors = normalizedOrgans.map((organ) => {
      const config = principalOrganConfigs[organ];
      return config
        ? getCssColorVar(config.bgColor)
        : getCssColorVar("bg-gray-300");
    });

    if (colors.length === 2) {
      return `linear-gradient(135deg, ${colors[0]} 0%, ${colors[0]} 50%, ${colors[1]} 50%, ${colors[1]} 100%)`;
    }

    const step = 100 / colors.length;
    const stops = colors
      .flatMap((color, index) => [
        `${color} ${index * step}%`,
        `${color} ${(index + 1) * step}%`,
      ])
      .join(", ");

    return `linear-gradient(135deg, ${stops})`;
  };

  return (
    <motion.div
      layout="position"
      exit={exit}
      data-organ-section={groupKey}
      className={organSection.wrapper}
    >
      <div className={organSection.layout}>
        {/* A principal organ: its own tile, in its colour (as the Chart's
            left column), above its box. */}
        {isOrgan ? (
          <div
            className={cn(
              organSection.organTile,
              entityChip.fade,
              tileDimmed && entityChip.dimmed,
              detailsOpen && entityChip.selected,
              jointTarget && entityChip.jointTarget,
            )}
            data-organ-tile={groupKey}
            data-dimmed={tileDimmed ? "" : undefined}
            style={{
              background: getCssColorVar(organBgColor),
              borderColor: borderColor,
            }}
          >
            <h2 className={organSection.organName}>{titleNode(true)}</h2>
          </div>
        ) : null}

        {/* The box: the organ's subsidiary bodies (or, for a section that is
            not an organ, its members) under the box's own title */}
        {hasBox && (
          <motion.div
            layout
            // Content stays inside the box while it grows or shrinks
            onLayoutAnimationStart={() => {
              if (boxRef.current) boxRef.current.style.overflow = "clip";
            }}
            onLayoutAnimationComplete={() => {
              if (boxRef.current) boxRef.current.style.overflow = "";
            }}
            ref={boxRef}
            className="relative"
            style={{
              background: `linear-gradient(to bottom, color-mix(in srgb, ${getCssColorVar(organBgColor)} 15%, transparent), color-mix(in srgb, ${getCssColorVar(organBgColor)} 20%, transparent))`,
            }}
          >
            <motion.div
              ref={headingRef}
              layout
              role={!collapsible ? undefined : "button"}
              tabIndex={!collapsible ? undefined : 0}
              aria-controls={!collapsible ? undefined : contentId}
              aria-expanded={!collapsible ? undefined : isExpanded}
              onClick={!collapsible ? undefined : handleHeadingClick}
              onKeyDown={!collapsible ? undefined : handleHeadingKeyDown}
              title={
                !collapsible
                  ? undefined
                  : isExpanded
                    ? "Click to collapse"
                    : "Click to expand"
              }
              className={`${organSection.headingRow}${collapsible ? "cursor-pointer" : ""}`}
              style={{
                borderColor: borderColor,
              }}
            >
              <div className="min-w-0 flex-1">
                {isOrgan ? (
                  sectionHeading && (
                    <h3 className={organSection.boxLabel}>
                      {sectionListPage ? (
                        <HeadingDetailsButton
                          page={sectionListPage}
                          onEntityClick={onEntityClick}
                          organLabel={groupLabel}
                          className="font-semibold"
                        >
                          {sectionHeading}
                        </HeadingDetailsButton>
                      ) : sectionHeadingLink ? (
                        <ExternalLink
                          href={sectionHeadingLink}
                          className="font-semibold hover:underline"
                          onClick={stopTogglePropagation}
                        >
                          {sectionHeading}
                        </ExternalLink>
                      ) : (
                        sectionHeading
                      )}
                      {getSectionHeadingFootnote(groupKey, sectionHeading) && (
                        <Footnote
                          footnoteNumbers={getSectionHeadingFootnote(
                            groupKey,
                            sectionHeading,
                          )!}
                          focusable={!collapsible}
                        />
                      )}
                    </h3>
                  )
                ) : (
                  <h2 className={organSection.boxTitle}>
                    {titleNode(!collapsible)}
                  </h2>
                )}
              </div>

              {collapsible && (
                <div className={organSection.collapseButtonWrapper}>
                  <div className={organSection.collapseButton}>
                    <span className="sr-only">
                      {isExpanded ? "Collapse section" : "Expand section"}
                    </span>
                    {isExpanded ? (
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </div>
                </div>
              )}
            </motion.div>

            {!headingOnly && (
              <div
                id={contentId}
                className={`${organSection.contentBorder} ${organSection.content}`}
                style={{ borderColor: borderColor }}
              >
                {skipCategoryLayer || !hasDefinedCategories ? (
                  <ChipRow className={organSection.skipCategoryChipRow}>
                    {groupClusters(skipLayerEntities).map((run) => {
                      const chips = run.map(({ entity, index }) => {
                        const { joinLeft, rounding } = getClusterShape(
                          skipLayerEntities,
                          index,
                        );
                        const slug = createEntitySlug(entity.entity);
                        const selected = openSlug === slug;
                        return (
                          <EntityTooltip key={entity.entity} entity={entity}>
                            <ChipButton
                              ref={(el: HTMLButtonElement | null) => {
                                if (el) chipRefs.current.set(entity.entity, el);
                                else chipRefs.current.delete(entity.entity);
                              }}
                              layoutId={chipLayoutId(entity.entity, groupKey)}
                              dimmed={isDimmed(entity.entity)}
                              type="button"
                              onClick={() => onEntityClick(slug)}
                              className={cn(
                                organBgColor,
                                organTextColor,
                                entityChip.withBorder,
                                rounding,
                                joinLeft && "border-l-black/10",
                                getReviewBorderClass(entity),
                                !isShownOnMobile(entity) && "hidden sm:block",
                                entityChip.chipEase,
                                selected && entityChip.selected,
                              )}
                              aria-current={selected ? "true" : undefined}
                              aria-label={`View details for ${entity.entity_long || entity.entity}`}
                              style={{
                                background: getCollapsedChipBackground(entity),
                              }}
                            >
                              <ChipLabel
                                id={entity.entity}
                                headingMarks={getHiddenHeadingFootnotes(
                                  entity.entity,
                                  groupKey,
                                  entity.category,
                                  sectionHeading,
                                )}
                              />
                            </ChipButton>
                          </EntityTooltip>
                        );
                      });
                      // A parent and its affiliated entities: one bar that never
                      // breaks across lines
                      return run.length === 1 ? (
                        chips[0]
                      ) : (
                        <motion.span
                          key={run[0].entity.entity}
                          className={entityChip.cluster}
                        >
                          {chips}
                        </motion.span>
                      );
                    })}
                  </ChipRow>
                ) : isExpanded ? (
                  <div className={organSection.categorySpacing}>
                    <AnimatePresence mode="popLayout" initial={false}>
                      {sortedCategories.map((category) => (
                        <CategorySection
                          key={category}
                          category={category}
                          entities={categorizedEntities[category]}
                          groupKey={groupKey}
                          onEntityClick={onEntityClick}
                          customBgColor={organBgColor}
                          customTextColor={organTextColor}
                          smallHeaders={smallCategoryHeaders}
                          showReviewBorders={showReviewBorders}
                          chipRefs={chipRefs}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <ChipRow className={organSection.collapsedChipRow}>
                    {groupClusters(collapsedPreviewEntities).map((run) => {
                      const chips = run.map(({ entity, index }) => {
                        const { joinLeft, rounding } = getClusterShape(
                          collapsedPreviewEntities,
                          index,
                        );
                        const slug = createEntitySlug(entity.entity);
                        const selected = openSlug === slug;
                        const chip = (
                          <EntityTooltip key={entity.entity} entity={entity}>
                            <ChipButton
                              ref={(el: HTMLButtonElement | null) => {
                                if (el) chipRefs.current.set(entity.entity, el);
                                else chipRefs.current.delete(entity.entity);
                              }}
                              layoutId={chipLayoutId(entity.entity, groupKey)}
                              dimmed={isDimmed(entity.entity)}
                              type="button"
                              onClick={() => onEntityClick(slug)}
                              className={cn(
                                organBgColor,
                                organTextColor,
                                entityChip.withBorder,
                                rounding,
                                joinLeft && "border-l-black/10",
                                getReviewBorderClass(entity),
                                !isShownOnMobile(entity) && "hidden sm:block",
                                entityChip.chipEase,
                                selected && entityChip.selected,
                              )}
                              aria-current={selected ? "true" : undefined}
                              aria-label={`View details for ${entity.entity_long || entity.entity}`}
                              style={{
                                background: getCollapsedChipBackground(entity),
                              }}
                            >
                              <ChipLabel
                                id={entity.entity}
                                headingMarks={getHiddenHeadingFootnotes(
                                  entity.entity,
                                  groupKey,
                                  entity.category,
                                  sectionHeading,
                                )}
                              />
                            </ChipButton>
                          </EntityTooltip>
                        );
                        // A body joined to two organs: a line to its other
                        // organ's tile while hovered or focused
                        const jointOrgans = getJointOrgans(entity, groupKey);
                        return jointOrgans.length > 0 ? (
                          <JointPlacement
                            key={entity.entity}
                            id={entity.entity}
                            organs={jointOrgans}
                          >
                            {chip}
                          </JointPlacement>
                        ) : (
                          chip
                        );
                      });
                      // A parent and its affiliated entities: one bar that
                      // never breaks across lines
                      return run.length === 1 ? (
                        chips[0]
                      ) : (
                        <motion.span
                          key={run[0].entity.entity}
                          className={entityChip.cluster}
                        >
                          {chips}
                        </motion.span>
                      );
                    })}
                  </ChipRow>
                )}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
