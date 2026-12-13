"use client";

import { Src } from "@/components/look/SourceOverlay";
import { classify, SYSTEM_TYPES } from "@/components/minimap/data";
import { chipDisplayNames, externalLinkEntities } from "@/lib/constants";
import { rememberOpener } from "@/lib/modalOpener";
import { lens } from "@/lib/styles";
import { cn, createEntitySlug } from "@/lib/utils";
import type { Entity } from "@/types/entity";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useSyncExternalStore, type ReactNode } from "react";

const RETURN_URL_KEY = "entityModalReturnUrl";

/** Opens the existing entity panel (`?entity=`) and keeps the lens in the
 * URL, so closing the panel returns to the same view. External-link rows
 * (for example the Main Committees) open their page, as in the chart. */
export function useOpenEntity() {
  const router = useRouter();
  return useCallback(
    (entity: Pick<Entity, "entity">, from?: HTMLElement | null) => {
      const external = externalLinkEntities[entity.entity];
      if (external) {
        window.open(external, "_blank", "noopener,noreferrer");
        return;
      }
      rememberOpener(from ?? null);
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

/** `?pdf=1`: show only the rows that are on the official chart (PDF). */
export const PDF_PARAM = "pdf";

const PDF_EVENT = "pdf-change";
const readPdf = () =>
  new URLSearchParams(window.location.search).get(PDF_PARAM) === "1";
function subscribePdf(onChange: () => void) {
  window.addEventListener(PDF_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(PDF_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

/** Reads `?pdf=1` without `useSearchParams`: the Types view is also the
 * static fallback of the version switch, which has no Suspense boundary
 * around it. The static HTML shows all rows. */
export function usePdfOnly() {
  const on = useSyncExternalStore(subscribePdf, readPdf, () => false);
  const set = useCallback((next: boolean) => {
    const params = new URLSearchParams(window.location.search);
    if (next) params.set(PDF_PARAM, "1");
    else params.delete(PDF_PARAM);
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
    window.dispatchEvent(new Event(PDF_EVENT));
  }, []);
  return [on, set] as const;
}

export const onPdf = (entity: Entity) => entity.is_on_pdf === true;

/** "N of these are on the official chart (PDF)" and the PDF-only toggle. */
export function PdfFilter({
  rows,
  on,
  onChange,
}: {
  rows: readonly Entity[];
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  const count = rows.filter(onPdf).length;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="text-sm text-slate-700">
        <Src
          kind="data"
          from="un-entities.json: is_on_pdf = true"
          note="Computed: rows of this view with is_on_pdf = true."
          className="font-semibold tabular-nums"
        >
          {count}
        </Src>{" "}
        <Src kind="agent" from="lens copy">
          {on
            ? "entities on the official chart (PDF) are shown."
            : `of these ${rows.length} are on the official chart (PDF).`}
        </Src>
      </p>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => onChange(!on)}
        className={lens.pdfToggle}
      >
        <span aria-hidden className={lens.pdfToggleBox}>
          {on ? "✓" : ""}
        </span>
        <Src kind="agent" from="lens copy">
          Only entities on the PDF chart
        </Src>
      </button>
    </div>
  );
}

/** The small tag on cards and rows that are not on the PDF chart. */
export function NotOnPdfTag({ entity }: { entity: Entity }) {
  if (onPdf(entity)) return null;
  return (
    <Src
      kind="data"
      from="un-entities.json: is_on_pdf = false"
      className={lens.tagNotPdf}
    >
      not on the PDF
    </Src>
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
      onClick={(event) => open(entity, event.currentTarget)}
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
      {dense && !onPdf(entity) && (
        <span className="mt-0.5 flex">
          <NotOnPdfTag entity={entity} />
        </span>
      )}
      {!dense &&
        (entity.is_ceb_member ||
          !onPdf(entity) ||
          (showOrgan && organs.length > 0)) && (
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
            <NotOnPdfTag entity={entity} />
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
