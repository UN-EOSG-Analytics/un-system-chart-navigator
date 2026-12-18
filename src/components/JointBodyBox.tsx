"use client";

import { chipLayoutId, usePresenceExit } from "@/lib/motion";
import { principalOrganConfigs } from "@/lib/constants";
import {
  cn,
  createEntitySlug,
  getCssColorVar,
  getCssColorVarDark,
} from "@/lib/utils";
import { Entity } from "@/types/entity";
import { motion } from "motion/react";
import EntityTooltip from "./EntityTooltip";
import { ChipButton, ChipLabel, getChipBackground } from "./EntitiesContainer";
import { useDimmed } from "./Filters";
import { JointPlacement } from "./JointHighlight";
import { useOpenEntitySlug } from "@/lib/useOpenEntity";
import { entityChip, jointBox, organSection } from "@/lib/styles";

const organColor = (organ: string) =>
  getCssColorVar(principalOrganConfigs[organ]?.bgColor ?? "bg-gray-300");

const organAccent = (organ: string) => {
  const config = principalOrganConfigs[organ];
  if (config?.borderColor) return getCssColorVar(config.borderColor);
  return getCssColorVarDark(config?.bgColor ?? "bg-gray-300");
};

/**
 * A body the chart joins to two principal organs (PBC, HLPF), in a box of
 * its own (side by side with the other one, after the General Assembly), as
 * on the published Chart: the box and the chip in
 * both organs' colours. As the Chart's connecting lines do, hovering or
 * focusing the chip draws a line to both organs' tiles (`JointPlacement`).
 */
export default function JointBodyBox({
  entity,
  organs,
  onEntityClick,
}: {
  entity: Entity;
  /** Its organs, in the chart's order (`getJointBodyOrgans`) */
  organs: string[];
  onEntityClick: (entitySlug: string) => void;
}) {
  const exit = usePresenceExit();
  const isDimmed = useDimmed();
  const openSlug = useOpenEntitySlug();
  // Dimmed while a view it is outside is previewed: the box with its chip,
  // as an organ tile is
  const dimmed = isDimmed(entity.entity);
  const slug = createEntitySlug(entity.entity);
  const selected = openSlug === slug;
  const label = entity.entity_long || entity.entity;
  const organNames = organs.map(
    (organ) => `the ${principalOrganConfigs[organ]?.label ?? organ}`,
  );
  const step = 100 / organs.length;
  const stops = (color: (organ: string) => string, mix?: number) =>
    organs
      .flatMap((organ, i) => {
        const c =
          mix === undefined
            ? color(organ)
            : `color-mix(in srgb, ${color(organ)} ${mix}%, transparent)`;
        return [`${c} ${i * step}%`, `${c} ${(i + 1) * step}%`];
      })
      .join(", ");

  return (
    <motion.div
      layout="position"
      exit={exit}
      data-joint-box={entity.entity}
      role="group"
      aria-label={`${label}, joined to ${organNames.join(" and ")}`}
      className={organSection.wrapper}
    >
      {/* The dimming is CSS, on an element of its own: Motion animates the
          outer one's opacity when it leaves */}
      <div
        data-dimmed={dimmed ? "" : undefined}
        className={cn(
          jointBox.box,
          entityChip.fade,
          dimmed && entityChip.dimmed,
        )}
        style={{
          background: `linear-gradient(135deg, ${stops(organColor, 18)})`,
          borderImage: `linear-gradient(to bottom, ${stops(organAccent)}) 1`,
        }}
      >
        <JointPlacement id={entity.entity} organs={organs}>
          <EntityTooltip entity={entity}>
            <ChipButton
              layoutId={chipLayoutId(entity.entity, "joint")}
              dimmed={false}
              type="button"
              onClick={() => onEntityClick(slug)}
              className={cn(
                principalOrganConfigs[organs[0]]?.bgColor,
                principalOrganConfigs[organs[0]]?.textColor ?? "text-black",
                entityChip.base,
                "rounded-full",
                entityChip.chipEase,
                selected && entityChip.selected,
              )}
              aria-current={selected ? "true" : undefined}
              aria-label={`View details for ${label}`}
              style={{ background: getChipBackground(entity, "") }}
            >
              <ChipLabel id={entity.entity} />
            </ChipButton>
          </EntityTooltip>
        </JointPlacement>
      </div>
    </motion.div>
  );
}
