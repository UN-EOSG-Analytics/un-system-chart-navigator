"use client";

import {
  chipExitTransition,
  chipHidden,
  chipLayoutId,
  fadeTransition,
  layoutTransition,
} from "@/lib/motion";
import {
  affiliatedEntities,
  chipDisplayNames,
  principalOrganConfigs,
} from "@/lib/constants";
import {
  cn,
  createEntitySlug,
  getCssColorVar,
  getEntityFootnote,
  normalizePrincipalOrgan,
} from "@/lib/utils";
import { Entity } from "@/types/entity";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, RefObject } from "react";
import EntityTooltip from "./EntityTooltip";
import { entityChip } from "@/lib/styles";
import { getJointOrgans } from "@/lib/utils";
import { useDimmed } from "./Filters";
import { JointPlacement } from "./JointHighlight";
import { useOpenEntitySlug } from "@/lib/useOpenEntity";

/** A chip's text: its label, then the Chart's footnote marks as plain text
 *  (the chip is the button; its sidebar lists the notes). `headingMarks`:
 *  the marks of a category heading that is not on screen
 *  (`getHiddenHeadingFootnotes`). */
export function ChipLabel({
  id,
  headingMarks = [],
}: {
  id: string;
  headingMarks?: number[];
}) {
  const marks = [
    ...new Set([...(getEntityFootnote(id) ?? []), ...headingMarks]),
  ].sort((a, b) => a - b);
  return (
    <>
      {chipDisplayNames[id] ?? id}
      {marks.length > 0 && (
        <span aria-hidden="true" className={entityChip.mark}>
          {marks.join(",")}
        </span>
      )}
    </>
  );
}

interface EntityGridProps {
  entities: Entity[];
  onEntityClick: (entitySlug: string) => void;
  customBgColor?: string;
  customTextColor?: string;
  showReviewBorders?: boolean;
  chipRefs?: RefObject<Map<string, HTMLButtonElement>>;
  /** Principal organ section the chips are rendered in */
  groupKey?: string;
}

function getChipBackground(
  entity: Entity,
  customBgColor: string,
): string | undefined {
  const normalizedOrgans = normalizePrincipalOrgan(entity.un_principal_organ);
  if (!normalizedOrgans || normalizedOrgans.length <= 1) {
    // Affiliated entities (e.g. UNCDF and UNV after UNDP) get a lighter shade of the
    // organ color so they read as subordinate to the parent they sort after.
    if (affiliatedEntities[entity.entity]) {
      return `color-mix(in srgb, ${getCssColorVar(customBgColor)} 55%, white)`;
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
    .flatMap((color, i) => [
      `${color} ${i * step}%`,
      `${color} ${(i + 1) * step}%`,
    ])
    .join(", ");
  return `linear-gradient(135deg, ${stops})`;
}

/**
 * Group key used to detect a parent entity and its affiliated children, which
 * the sort order guarantees are rendered contiguously. Affiliated entities map
 * to their parent's name; everything else maps to itself.
 */
function getGroupKey(entity: Entity): string {
  return affiliatedEntities[entity.entity]?.parent ?? entity.entity;
}

/** Two adjacent chips belong to the same affiliated cluster (parent + children). */
function sameCluster(a: Entity | undefined, b: Entity | undefined): boolean {
  if (!a || !b) return false;
  return (
    getGroupKey(a) === getGroupKey(b) &&
    (!!affiliatedEntities[a.entity] || !!affiliatedEntities[b.entity])
  );
}

/**
 * Rounding and join flag of the chip at `index` in a row: a parent entity and
 * its affiliated children render as one connected segmented bar.
 */
export function getClusterShape(entities: Entity[], index: number) {
  const entity = entities[index];
  const joinLeft = sameCluster(entities[index - 1], entity);
  const joinRight = sameCluster(entity, entities[index + 1]);
  const rounding =
    joinLeft && joinRight
      ? "rounded-none"
      : joinLeft
        ? "rounded-l-none rounded-r-full"
        : joinRight
          ? "rounded-r-none rounded-l-full"
          : "rounded-full";
  return { joinLeft, rounding };
}

/**
 * The row split into runs: a parent entity and its affiliated children form
 * one run (rendered as one unbreakable bar), every other chip its own.
 * Items keep their index in the row, for `getClusterShape`.
 */
export function groupClusters<T extends Entity>(
  entities: T[],
): { entity: T; index: number }[][] {
  const runs: { entity: T; index: number }[][] = [];
  entities.forEach((entity, index) => {
    if (index > 0 && sameCluster(entities[index - 1], entity))
      runs[runs.length - 1].push({ entity, index });
    else runs.push([{ entity, index }]);
  });
  return runs;
}

/**
 * A chip's button: it glides to its new place on any layout change (its
 * `layoutId` matches across the collapsed preview and the expanded section),
 * fades and shrinks out when a search or view removes it (inside an
 * `AnimatePresence`), and dims while a filter it fails is previewed.
 */
export function ChipButton({
  layoutId,
  dimmed,
  ...props
}: ComponentProps<typeof motion.button> & {
  layoutId: string;
  dimmed: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      layoutId={layoutId}
      initial={reduce ? false : chipHidden}
      animate={{ opacity: dimmed ? 0.5 : 1, scale: 1 }}
      exit={
        reduce ? undefined : { ...chipHidden, transition: chipExitTransition }
      }
      whileTap={{ opacity: 0.7 }}
      transition={{ layout: layoutTransition, default: fadeTransition }}
      data-dimmed={dimmed ? "" : undefined}
      {...props}
    />
  );
}

/**
 * A row of chips (and clusters): a run that leaves is popped out of the
 * layout, so the rest close the gap while it fades.
 */
export function ChipRow({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <AnimatePresence mode="popLayout" initial={false}>
        {children}
      </AnimatePresence>
    </div>
  );
}

export default function EntityContainer({
  entities,
  onEntityClick,
  customBgColor = "bg-gray-200",
  customTextColor = "text-black",
  showReviewBorders = false,
  chipRefs,
  groupKey,
}: EntityGridProps) {
  const isDimmed = useDimmed();
  const openSlug = useOpenEntitySlug();

  const renderChip = (entity: Entity, index: number) => {
    // A parent entity and its affiliated children render as one connected
    // segmented bar: square the touching edges and divide with a hairline,
    // so they read as related rather than standalone chips.
    const { joinLeft, rounding } = getClusterShape(entities, index);

    const jointOrgans = groupKey ? getJointOrgans(entity, groupKey) : [];
    const label = entity.entity_long || entity.entity;
    const dimmed = isDimmed(entity.entity);
    const slug = createEntitySlug(entity.entity);
    const selected = openSlug === slug;

    const chip = (
      <EntityTooltip key={entity.entity} entity={entity}>
        <ChipButton
          ref={(el: HTMLButtonElement | null) => {
            if (el) chipRefs?.current.set(entity.entity, el);
            else chipRefs?.current.delete(entity.entity);
          }}
          layoutId={chipLayoutId(entity.entity, groupKey ?? "")}
          dimmed={dimmed}
          type="button"
          onClick={() => onEntityClick(slug)}
          className={cn(
            customBgColor,
            customTextColor,
            entityChip.base,
            rounding,
            joinLeft && "border-l border-black/10",
            showReviewBorders &&
              entity.review_needed &&
              "outline-2 outline-red-600",
            entityChip.chipEase,
            selected && entityChip.selected,
          )}
          aria-current={selected ? "true" : undefined}
          aria-label={`View details for ${label}`}
          style={{
            background: getChipBackground(entity, customBgColor),
          }}
        >
          <ChipLabel id={entity.entity} />
        </ChipButton>
      </EntityTooltip>
    );

    if (jointOrgans.length === 0) return chip;
    // A body the chart joins to two principal organs (PBC, HLPF): a line to
    // its other organ's tile while hovered or focused
    return (
      <JointPlacement
        key={entity.entity}
        id={entity.entity}
        organs={jointOrgans}
      >
        {chip}
      </JointPlacement>
    );
  };

  return (
    <ChipRow className={entityChip.container}>
      {groupClusters(entities).map((run) =>
        run.length === 1 ? (
          renderChip(run[0].entity, run[0].index)
        ) : (
          <motion.span
            key={run[0].entity.entity}
            className={entityChip.cluster}
          >
            {run.map(({ entity, index }) => renderChip(entity, index))}
          </motion.span>
        ),
      )}
    </ChipRow>
  );
}
