"use client";

import { Src } from "@/components/look/SourceOverlay";
import { PRINCIPAL_ORGANS } from "@/components/minimap/data";
import {
  categoryOrderByPrincipalOrgan,
  chipTooltips,
  footnoteDefinitions,
  principalOrganConfigs,
} from "@/lib/constants";
import {
  chartEntities,
  chartLinkCards,
  entitiesUnderOrgan,
  groupBy,
  isOrganization,
  organsOf,
} from "@/lib/lenses";
import { lens } from "@/lib/styles";
import Link from "next/link";
import type { Entity } from "@/types/entity";
import { ChevronDown, ExternalLink } from "lucide-react";
import { useState, type ReactNode } from "react";
import { LensHeader, NotOnPdfTag, displayCode, useOpenEntity } from "./shared";

const shown = chartEntities.filter((entity) => !isOrganization(entity));
const dual = shown.filter((entity) => organsOf(entity).length > 1);
const organizationCount = chartEntities.length - shown.length;

function categoryOrder(organ: string) {
  const order = categoryOrderByPrincipalOrgan[organ] ?? {};
  return Object.keys(order).sort((a, b) => order[a] - order[b]);
}

function Leaf({ entity, organ }: { entity: Entity; organ: string }) {
  const open = useOpenEntity();
  const others = organsOf(entity).filter((o) => o !== organ);
  return (
    <li>
      <button
        type="button"
        className={lens.leaf}
        onClick={(event) => open(entity, event.currentTarget)}
      >
        <Src
          kind="data"
          from="un-entities.json: entity"
          className={lens.leafCode}
        >
          {displayCode(entity)}
        </Src>
        {entity.entity_long && entity.entity_long !== entity.entity && (
          <Src
            kind="data"
            from="un-entities.json: entity_long"
            className={lens.leafName}
          >
            {entity.entity_long}
          </Src>
        )}
        {(others.length > 0 || !entity.is_on_pdf) && (
          <span className={lens.leafMeta}>
            {others.length > 0 && (
              <Src
                kind="data"
                from="un-entities.json: un_principal_organ"
                className={lens.leafNote}
              >
                also under {others.join(", ")}
              </Src>
            )}
            <NotOnPdfTag entity={entity} />
          </span>
        )}
      </button>
    </li>
  );
}

/** One category under an organ: a disclosure button (open by default) with
 * its count, and the list of rows. */
function TreeGroup({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const listId = `tree-${id.replace(/[^a-zA-Z0-9]+/g, "-")}`;
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className={lens.treeSummary}
      >
        <ChevronDown
          aria-hidden
          className={`size-4 shrink-0 self-center text-[var(--data-ink-soft)] transition-transform duration-150 ${open ? "" : "-rotate-90"}`}
        />
        <Src kind="data" from="un-entities.json: category">
          {title}
        </Src>
        <Src
          kind="data"
          from="un-entities.json: count of rows"
          className={lens.subCount}
        >
          {count}
        </Src>
      </button>
      <ul id={listId} hidden={!open} className={lens.treeLeaves}>
        {children}
      </ul>
    </>
  );
}

function OrganTree({ organ, color }: { organ: string; color: string }) {
  const under = entitiesUnderOrgan(organ);
  const bodies = under.filter((entity) => !isOrganization(entity));
  const orgs = under.filter(isOrganization);
  const groups = groupBy(
    bodies,
    (entity) =>
      entity.category ??
      (organ === "Secretariat" ? "Departments and Offices" : ""),
    organ === "Secretariat"
      ? ["Departments and Offices"]
      : categoryOrder(organ),
  );
  const links = chartLinkCards.filter((card) =>
    card.un_principal_organ.includes(organ),
  );
  const config = principalOrganConfigs[organ];
  return (
    <section className={lens.organ} aria-labelledby={`organ-${organ}`}>
      <div className={lens.organHead} style={{ borderTopColor: color }}>
        <Src
          kind="data"
          from="un-entities.json: un_principal_organ"
          as="h3"
          className={lens.sectionTitle}
        >
          <span id={`organ-${organ}`}>{organ}</span>
        </Src>
        <Src
          kind="data"
          from="un-entities.json: rows under this organ, without organizations"
          className={lens.sectionCount}
        >
          {bodies.length}
        </Src>
        {config?.labelLink && (
          <Src kind="repo" from="constants.ts principalOrganConfigs.labelLink">
            <a
              href={config.labelLink}
              target="_blank"
              rel="noopener noreferrer"
              className={lens.externalLink}
            >
              Website <ExternalLink aria-hidden className="size-3" />
            </a>
          </Src>
        )}
      </div>
      <div className={lens.organBody}>
        {organ === "Trusteeship Council" && (
          <Src
            kind="repo"
            from="constants.ts footnoteDefinitions[4]"
            as="p"
            className="text-sm text-slate-600"
          >
            {footnoteDefinitions[4]}
          </Src>
        )}
        {groups.length > 0 && (
          <ul className={lens.tree}>
            {groups.map(([category, list]) => (
              <li key={category || "none"} className={lens.treeNode}>
                <TreeGroup
                  id={`${organ}-${category || "none"}`}
                  title={category || organ}
                  count={list.length}
                >
                  {list.map((entity) => (
                    <Leaf key={entity.entity} entity={entity} organ={organ} />
                  ))}
                </TreeGroup>
              </li>
            ))}
          </ul>
        )}
        {links.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-2">
            <Src
              kind="agent"
              from="lens copy"
              className="py-1 text-xs text-[var(--data-ink-soft)]"
            >
              More on un.org:
            </Src>
            {links.map((card) => (
              <Src
                key={card.entity}
                kind="repo"
                from="constants.ts placeholderEntities"
              >
                <a
                  href={card.entity_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={lens.externalLink}
                >
                  {chipTooltips[card.entity] ?? card.entity}
                  <ExternalLink aria-hidden className="size-3" />
                </a>
              </Src>
            ))}
          </div>
        )}
        {orgs.length > 0 && (
          <Src
            kind="data"
            from="un-entities.json: organization rows under this organ"
            as="p"
            className="mt-3 text-sm text-slate-600"
          >
            {orgs.length} organizations also report to the {organ}:{" "}
            {orgs.map(displayCode).join(", ")}.{" "}
            <Link href="/?view=organizations" className={lens.link}>
              See Organizations only
            </Link>
          </Src>
        )}
      </div>
    </section>
  );
}

/** "Organs only": the principal organs and their subsidiary bodies. */
export default function OrgansView() {
  return (
    <div className={lens.container}>
      <LensHeader
        eyebrow="Organs only"
        lead="Six principal organs"
        leadSrc="Charter of the United Nations, Article 7 (the six organs); constants.ts principalOrganConfigs"
        rest=" and their subsidiary bodies"
      >
        <Src kind="agent" from="lens copy" as="p" className={lens.intro}>
          The General Assembly, the Security Council, the Economic and Social
          Council, the Trusteeship Council, the International Court of Justice
          and the Secretariat, each with the bodies, offices and missions that
          the chart puts under it.
        </Src>
        <Src
          kind="data"
          from="un-entities.json: counts"
          note="Computed: rows that are not of an organization type; rows with two principal organs."
          as="p"
          className={lens.note}
        >
          {shown.length} entities.{" "}
          {dual.length > 0 && (
            <>
              {dual.map(displayCode).join(" and ")}{" "}
              {dual.length === 1 ? "is" : "are"} under two organs and show
              twice.{" "}
            </>
          )}
          The {organizationCount} organizations (funds and programmes, agencies
          and others) are in “Organizations only”.
        </Src>
      </LensHeader>
      {PRINCIPAL_ORGANS.map((organ) => (
        <OrganTree key={organ.id} organ={organ.id} color={organ.color} />
      ))}
    </div>
  );
}
