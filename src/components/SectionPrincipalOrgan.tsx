"use client";

import {
  chipTransitionName,
  organTransitionName,
  withTransition,
} from "@/lib/viewTransition";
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
  getCssColorVar,
  getCssColorVarDark,
  isJointPlacement,
  getSortedCategories,
  naturalCompareEntities,
  normalizePrincipalOrgan,
} from "@/lib/utils";
import { Entity } from "@/types/entity";
import {
  ExternalLink as ExternalLinkIcon,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { KeyboardEvent, MouseEvent, useEffect, useRef, useState } from "react";
import { getHeadingListPage, isShownOnMobile } from "@/lib/entities";
import HeadingDetailsButton from "./HeadingDetailsButton";
import Footnote from "./Footnote";
import CategorySection from "./SectionCategory";
import ExternalLink from "./ExternalLink";
import EntityTooltip from "./EntityTooltip";
import { getClusterShape } from "./EntitiesContainer";
import { useDimmed } from "./Filters";
import { JointPlacement } from "./JointHighlight";
import { entityChip, organSection } from "@/lib/styles";

interface PrincipalOrganSectionProps {
  groupKey: string;
  entities: Entity[];
  onEntityClick: (entitySlug: string) => void;
  showReviewBorders?: boolean;
  forceExpanded?: boolean;
}

export default function PrincipalOrganSection({
  groupKey,
  entities,
  onEntityClick,
  showReviewBorders = false,
  forceExpanded,
}: PrincipalOrganSectionProps) {
  const organConfig = principalOrganConfigs[groupKey];
  const groupLabel = organConfig?.label || groupKey;
  const organBgColor = organConfig?.bgColor || "bg-gray-300";
  const organTextColor = organConfig?.textColor || "text-black";
  const sectionHeading = organConfig?.sectionHeading || null;
  const sectionHeadingLink = organConfig?.sectionHeadingLink || null;
  const labelLink = organConfig?.labelLink || null;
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
  const [isExpanded, setIsExpanded] = useState(
    organConfig?.defaultCollapsed !== true,
  );

  // "Expand all" / "Collapse all" (its view transition is started in
  // EntityGrid and waits for this update)
  useEffect(() => {
    if (forceExpanded !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsExpanded(forceExpanded);
    }
  }, [forceExpanded]);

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
  // included (IRMCT, IBRD/IDA/IFC): A–Z by the label shown, joined chips
  // right after their parent
  const label = (id: string) => chipDisplayNames[id] ?? id;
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
  const chipRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Chips glide between the preview row and their sections, and the box
  // grows or shrinks (a view transition; none under reduced motion)
  const toggleExpanded = () => {
    withTransition(() => setIsExpanded((prev) => !prev));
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
    <div
      className={organSection.wrapper}
      style={{
        viewTransitionName: organTransitionName(groupKey),
        viewTransitionClass: "organ",
      }}
    >
      <div
        className="relative"
        style={{
          background: `linear-gradient(to bottom, color-mix(in srgb, ${getCssColorVar(organBgColor)} 15%, transparent), color-mix(in srgb, ${getCssColorVar(organBgColor)} 20%, transparent))`,
        }}
      >
        {/* Principal Organ Heading */}
        <div
          role={headingOnly || noCollapse ? undefined : "button"}
          tabIndex={headingOnly || noCollapse ? undefined : 0}
          aria-controls={headingOnly || noCollapse ? undefined : contentId}
          aria-expanded={headingOnly || noCollapse ? undefined : isExpanded}
          onClick={headingOnly || noCollapse ? undefined : handleHeadingClick}
          onKeyDown={
            headingOnly || noCollapse ? undefined : handleHeadingKeyDown
          }
          title={
            headingOnly || noCollapse
              ? undefined
              : isExpanded
                ? "Click to collapse"
                : "Click to expand"
          }
          className={`${organSection.headingRow}${headingOnly || noCollapse ? "" : "cursor-pointer"}`}
          style={{
            borderColor: borderColor,
          }}
        >
          <div className="min-w-0 flex-1">
            <h2 className={organSection.title}>
              {titleListPage ? (
                <HeadingDetailsButton
                  page={titleListPage}
                  onEntityClick={onEntityClick}
                  className="font-bold text-black"
                  iconClassName="h-[0.6em] w-[0.6em]"
                >
                  {groupLabel}
                </HeadingDetailsButton>
              ) : labelLink ? (
                <ExternalLink
                  href={labelLink}
                  className="font-bold text-black hover:underline"
                  icon={false}
                  onClick={stopTogglePropagation}
                >
                  {groupLabel}
                </ExternalLink>
              ) : (
                groupLabel
              )}
              {getCategoryFootnote(groupKey) && (
                <Footnote
                  footnoteNumbers={getCategoryFootnote(groupKey)!}
                  focusable={headingOnly || noCollapse}
                />
              )}
              {labelLink && (
                <ExternalLinkIcon
                  className="ml-[0.15em] inline-block h-[0.6em] w-[0.6em] shrink-0 -translate-y-[0.15em] align-middle"
                  aria-hidden="true"
                />
              )}
            </h2>
            {sectionHeading && (
              <h3 className={organSection.subtitle}>
                {sectionListPage ? (
                  <HeadingDetailsButton
                    page={sectionListPage}
                    onEntityClick={onEntityClick}
                    organLabel={groupLabel}
                    className="font-semibold text-gray-500"
                  >
                    {sectionHeading}
                  </HeadingDetailsButton>
                ) : sectionHeadingLink ? (
                  <ExternalLink
                    href={sectionHeadingLink}
                    className="font-semibold text-gray-500 hover:underline"
                    onClick={stopTogglePropagation}
                  >
                    {sectionHeading}
                  </ExternalLink>
                ) : (
                  sectionHeading
                )}
              </h3>
            )}
          </div>

          {!headingOnly && !noCollapse && (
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
        </div>

        {!headingOnly && (
          <div
            id={contentId}
            className={`${organSection.contentBorder} ${organSection.content}`}
            style={{ borderColor: borderColor }}
          >
            {skipCategoryLayer || !hasDefinedCategories ? (
              <div className={organSection.skipCategoryChipRow}>
                {skipLayerEntities.map((entity, index) => {
                  const { joinLeft, rounding } = getClusterShape(
                    skipLayerEntities,
                    index,
                  );
                  return (
                    <EntityTooltip key={entity.entity} entity={entity}>
                      <button
                        ref={(el) => {
                          if (el) chipRefs.current.set(entity.entity, el);
                          else chipRefs.current.delete(entity.entity);
                        }}
                        type="button"
                        onClick={() =>
                          onEntityClick(createEntitySlug(entity.entity))
                        }
                        className={cn(
                          organBgColor,
                          organTextColor,
                          entityChip.withBorder,
                          rounding,
                          joinLeft && "-ml-1 border-l-black/10 sm:-ml-1.5",
                          getReviewBorderClass(entity),
                          !isShownOnMobile(entity) && "hidden sm:block",
                          entityChip.fade,
                          isDimmed(entity.entity) && entityChip.dimmed,
                        )}
                        data-dimmed={isDimmed(entity.entity) ? "" : undefined}
                        aria-label={`View details for ${entity.entity_long || entity.entity}`}
                        style={{
                          background: getCollapsedChipBackground(entity),
                          viewTransitionName: chipTransitionName(
                            entity.entity,
                            groupKey,
                          ),
                        }}
                      >
                        {chipDisplayNames[entity.entity] ?? entity.entity}
                      </button>
                    </EntityTooltip>
                  );
                })}
              </div>
            ) : isExpanded ? (
              <div className={organSection.categorySpacing}>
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
              </div>
            ) : (
              <div className={organSection.collapsedChipRow}>
                {collapsedPreviewEntities.map((entity, index) => {
                  const joint = isJointPlacement(entity, groupKey);
                  const { joinLeft, rounding } = getClusterShape(
                    collapsedPreviewEntities,
                    index,
                  );
                  const chip = (
                    <EntityTooltip key={entity.entity} entity={entity}>
                      <button
                        ref={(el) => {
                          if (el) chipRefs.current.set(entity.entity, el);
                          else chipRefs.current.delete(entity.entity);
                        }}
                        type="button"
                        onClick={() =>
                          onEntityClick(createEntitySlug(entity.entity))
                        }
                        className={cn(
                          organBgColor,
                          organTextColor,
                          entityChip.withBorder,
                          rounding,
                          joinLeft && "-ml-1 border-l-black/10 sm:-ml-1.5",
                          getReviewBorderClass(entity),
                          !isShownOnMobile(entity) && "hidden sm:block",
                          entityChip.fade,
                          isDimmed(entity.entity) && entityChip.dimmed,
                        )}
                        data-dimmed={isDimmed(entity.entity) ? "" : undefined}
                        aria-label={`View details for ${entity.entity_long || entity.entity}`}
                        style={{
                          background: getCollapsedChipBackground(entity),
                          viewTransitionName: chipTransitionName(
                            entity.entity,
                            groupKey,
                          ),
                        }}
                      >
                        {chipDisplayNames[entity.entity] ?? entity.entity}
                      </button>
                    </EntityTooltip>
                  );
                  // A body shown under two organs: in the compact preview the
                  // chip has no caption but still lights up with its other
                  // placement (hover, focus, open sidebar)
                  return joint ? (
                    <JointPlacement key={entity.entity} id={entity.entity}>
                      {chip}
                    </JointPlacement>
                  ) : (
                    chip
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
