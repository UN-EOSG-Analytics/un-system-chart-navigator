"use client";

import { Src } from "@/components/look/SourceOverlay";
import { SYSTEM_TYPES } from "@/components/minimap/data";
import { chartEntities, classify, organizations } from "@/lib/lenses";
import { lens } from "@/lib/styles";
import Link from "next/link";
import { useState } from "react";
import {
  EntityCard,
  LensHeader,
  onPdf,
  PdfFilter,
  Segmented,
  Swatch,
  displayCode,
  useOpenEntity,
  usePdfOnly,
} from "./shared";

type Filter = "all" | "ceb";

const orgTypes = SYSTEM_TYPES.filter((type) => type.band === "organizations");
const otherTypes = SYSTEM_TYPES.filter((type) => type.band !== "organizations");
const typeLabel = (entity: (typeof chartEntities)[number]) =>
  SYSTEM_TYPES.find((t) => t.id === classify(entity))!.label;

/** Secretariat entities with their own intergovernmental governing bodies
 * (agent list, not a chart field): UNODC (CND, CCPCJ) and the five
 * regional commissions. They stay in their chart type. */
const OWN_GOVERNANCE_CODES = ["UNODC", "ECA", "ECE", "ECLAC", "ESCAP", "ESCWA"];
const ownGovernance = OWN_GOVERNANCE_CODES.map((code) => {
  const entity = chartEntities.find((e) => e.entity === code);
  if (!entity)
    throw new Error(`OrganizationsView: "${code}" is not in the chart data`);
  return entity;
});
const [unodc, ...commissions] = ownGovernance;

/** An inline link-style button that opens the entity panel. */
function EntityLink({ entity }: { entity: (typeof chartEntities)[number] }) {
  const open = useOpenEntity();
  return (
    <button
      type="button"
      onClick={(event) => open(entity, event.currentTarget)}
      className={lens.link}
    >
      {displayCode(entity)}
    </button>
  );
}

/** "Organizations only": no organs, grouped by type, with a CEB filter. */
export default function OrganizationsView() {
  const [filter, setFilter] = useState<Filter>("all");
  const [pdfOnly, setPdfOnly] = usePdfOnly();
  const base = pdfOnly ? chartEntities.filter(onPdf) : chartEntities;
  const orgs = base.filter((entity) => organizations.includes(entity));
  // The CEB filter uses is_ceb_member on all rows, not only organizations.
  const cebAll = base.filter((entity) => entity.is_ceb_member);
  const cebElsewhere = cebAll.filter(
    (entity) => !organizations.includes(entity),
  );
  const rows = filter === "ceb" ? cebAll.filter((e) => orgs.includes(e)) : orgs;
  return (
    <div className={lens.container}>
      <LensHeader
        eyebrow="Organizations only"
        lead={`${organizations.length} organizations`}
        leadSrc="un-entities.json: rows of the five organization types"
        rest=" of the UN System"
      >
        <Src kind="agent" from="lens copy" as="p" className={lens.intro}>
          The funds and programmes, the research and training institutes, the
          other entities, the specialized agencies and the related
          organizations. The Secretariat, the field missions and the
          intergovernmental bodies are not in this view.
        </Src>
        <Src
          kind="agent"
          from="components/lenses/OrganizationsView.tsx OWN_GOVERNANCE_CODES"
          note="Agent list of Secretariat entities with their own governing bodies; the types come from the chart data."
          as="p"
          className={lens.note}
        >
          Some Secretariat entities have their own governing bodies but keep
          their chart type: <EntityLink entity={unodc} /> ({typeLabel(unodc)})
          and the five regional commissions{" "}
          {commissions.map((entity, i) => (
            <span key={entity.entity}>
              {i > 0 && (i === commissions.length - 1 ? " and " : ", ")}
              <EntityLink entity={entity} />
            </span>
          ))}{" "}
          ({typeLabel(commissions[0])}).
        </Src>
        <PdfFilter rows={organizations} on={pdfOnly} onChange={setPdfOnly} />
      </LensHeader>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Segmented<Filter>
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[
            {
              value: "all",
              label: "All organizations",
              count: orgs.length,
              from: "un-entities.json: organization rows",
            },
            {
              value: "ceb",
              label: "CEB members",
              count: cebAll.length,
              from: "un-entities.json: is_ceb_member = true, all rows",
            },
          ]}
        />
        {filter === "ceb" && cebElsewhere.length > 0 && (
          <Src
            kind="data"
            from="un-entities.json: is_ceb_member, un_principal_organ"
            note="Computed: CEB members whose type is not an organization type."
            as="p"
            className="text-sm text-slate-600"
          >
            {cebElsewhere.map(displayCode).join(", ")}{" "}
            {cebElsewhere.length === 1 ? "is" : "are"} counted in the{" "}
            {[...new Set(cebElsewhere.map(typeLabel))].join(" and ")} type, so{" "}
            {cebElsewhere.length === 1 ? "it is" : "they are"} not in “All
            organizations”.{" "}
            {cebElsewhere.length === 1 ? "It shows" : "They show"} at the end of
            this list.
          </Src>
        )}
      </div>

      {orgTypes.map((type) => {
        const list = rows.filter((entity) => classify(entity) === type.id);
        if (list.length === 0) return null;
        return (
          <section
            key={type.id}
            id={`type-${type.id}`}
            className={lens.section}
          >
            <div className={lens.sectionHead}>
              <Swatch color={type.color} />
              <Src
                kind="data"
                from="un-entities.json: un_principal_organ / category"
                note={`Rule: ${type.rule}`}
                as="h3"
                className={lens.sectionTitle}
              >
                {type.label}
              </Src>
              <Src
                kind="data"
                from="un-entities.json: count of rows"
                className={lens.sectionCount}
              >
                {list.length}
              </Src>
            </div>
            <Src
              kind="agent"
              from="components/minimap/data.ts SYSTEM_TYPES.description"
              as="p"
              className={lens.sectionDesc}
            >
              {type.description}
            </Src>
            <div className={lens.grid}>
              {list.map((entity) => (
                <EntityCard key={entity.entity} entity={entity} showOrgan />
              ))}
            </div>
          </section>
        );
      })}

      {filter === "ceb" && cebElsewhere.length > 0 && (
        <section className={lens.section}>
          <div className={lens.sectionHead}>
            <Src
              kind="agent"
              from="lens copy"
              as="h3"
              className={lens.sectionTitle}
            >
              CEB members in other types
            </Src>
            <Src
              kind="data"
              from="un-entities.json: count of rows"
              className={lens.sectionCount}
            >
              {cebElsewhere.length}
            </Src>
          </div>
          <div className={lens.grid}>
            {cebElsewhere.map((entity) => (
              <EntityCard key={entity.entity} entity={entity} showOrgan />
            ))}
          </div>
        </section>
      )}

      <aside className={lens.aside} aria-label="Not in this view">
        <Src
          kind="agent"
          from="lens copy"
          as="p"
          className="font-semibold text-[#1a1a1a]"
        >
          Not in this view
        </Src>
        <ul className={lens.asideList}>
          {otherTypes.map((type) => (
            <li key={type.id}>
              <Link
                href={
                  type.id === "organ-bodies"
                    ? "/?view=organs"
                    : `/?view=types#type-${type.id}`
                }
                className={lens.asideItem}
              >
                <Src
                  kind="data"
                  from="un-entities.json: count of rows"
                  className={lens.asideCount}
                >
                  {
                    chartEntities.filter(
                      (entity) => classify(entity) === type.id,
                    ).length
                  }
                </Src>
                <Src
                  kind="data"
                  from="components/minimap/data.ts SYSTEM_TYPES.label"
                  className="mt-1 text-sm"
                >
                  {type.label}
                </Src>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
