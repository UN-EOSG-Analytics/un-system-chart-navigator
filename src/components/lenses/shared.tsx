"use client";

import { Src } from "@/components/look/SourceOverlay";
import { classify, SYSTEM_TYPES } from "@/components/minimap/data";
import { chipDisplayNames, externalLinkEntities } from "@/lib/constants";
import { lens } from "@/lib/styles";
import { cn, createEntitySlug } from "@/lib/utils";
import type { Entity } from "@/types/entity";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, type ReactNode } from "react";

const RETURN_URL_KEY = "entityModalReturnUrl";

/** Opens the existing entity panel (`?entity=`) and keeps the lens in the
 * URL, so closing the panel returns to the same view. External-link rows
 * (for example the Main Committees) open their page, as in the chart. */
export function useOpenEntity() {
  const router = useRouter();
  return useCallback(
    (entity: Pick<Entity, "entity">) => {
      const external = externalLinkEntities[entity.entity];
      if (external) {
        window.open(external, "_blank", "noopener,noreferrer");
        return;
      }
      const params = new URLSearchParams(window.location.search);
      params.delete("entity");
      const back = params.toString();
      sessionStorage.setItem(RETURN_URL_KEY, back ? `/?${back}` : "/");
      params.set("entity", createEntitySlug(entity.entity));
      router.replace(`/?${params.toString()}`, { scroll: false });
    },
    [router],
  );
}

export const typeOf = (entity: Entity) =>
  SYSTEM_TYPES.find((type) => type.id === classify(entity))!;

export function displayCode(entity: Entity) {
  return chipDisplayNames[entity.entity] ?? entity.entity;
}

/** Page head of a lens: eyebrow, editorial title, intro. */
export function LensHeader({
  eyebrow,
  lead,
  rest,
  leadSrc,
  children,
}: {
  eyebrow: string;
  lead: ReactNode;
  rest: ReactNode;
  leadSrc: string;
  children?: ReactNode;
}) {
  return (
    <header>
      <Src kind="agent" from="lens copy" as="p" className={lens.eyebrow}>
        {eyebrow}
      </Src>
      <h2 className={lens.display}>
        <Src kind="data" from={leadSrc} className={lens.displayLead}>
          {lead}
        </Src>
        <Src kind="agent" from="lens copy">
          {rest}
        </Src>
      </h2>
      {children}
    </header>
  );
}

/** One entity as a card; opens the entity panel. */
export function EntityCard({
  entity,
  dense = false,
  showOrgan = false,
}: {
  entity: Entity;
  dense?: boolean;
  showOrgan?: boolean;
}) {
  const open = useOpenEntity();
  const type = typeOf(entity);
  const external = Boolean(externalLinkEntities[entity.entity]);
  const organs = (entity.un_principal_organ ?? []).filter(
    (organ) => organ !== type.label,
  );
  return (
    <button
      type="button"
      onClick={() => open(entity)}
      className={dense ? lens.cardDense : lens.card}
      aria-label={`${entity.entity_long || entity.entity}${external ? " (opens an external page)" : ""}`}
    >
      <Src
        kind="data"
        from="un-entities.json: entity"
        className={lens.cardCode}
      >
        <span
          aria-hidden
          className={lens.dot}
          style={{ background: type.color }}
        />
        {displayCode(entity)}
        {external && (
          <ExternalLink aria-hidden className="size-3 text-slate-400" />
        )}
      </Src>
      {entity.entity_long && entity.entity_long !== entity.entity && (
        <Src
          kind="data"
          from="un-entities.json: entity_long"
          className={dense ? lens.cardNameDense : lens.cardName}
        >
          {entity.entity_long}
        </Src>
      )}
      {!dense && (entity.is_ceb_member || (showOrgan && organs.length > 0)) && (
        <span className={lens.cardMeta}>
          {entity.is_ceb_member && (
            <Src
              kind="data"
              from="un-entities.json: is_ceb_member"
              className={lens.tagCeb}
            >
              CEB
            </Src>
          )}
          {showOrgan &&
            organs.map((organ) => (
              <Src
                key={organ}
                kind="data"
                from="un-entities.json: un_principal_organ"
                className={lens.tag}
              >
                {organ}
              </Src>
            ))}
        </span>
      )}
    </button>
  );
}

/** Segmented filter in the Results look (ARIA radiogroup). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; count: number; from: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={lens.toggle}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={lens.toggleOption}
        >
          <Src kind="agent" from="lens copy">
            {option.label}
          </Src>
          <Src kind="data" from={option.from} className={lens.toggleCount}>
            {option.count}
          </Src>
        </button>
      ))}
    </div>
  );
}

export function Swatch({
  color,
  className,
}: {
  color: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(lens.swatch, className)}
      style={{ background: color }}
    />
  );
}
