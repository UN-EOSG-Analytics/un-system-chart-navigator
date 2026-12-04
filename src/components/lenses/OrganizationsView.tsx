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
  Segmented,
  Swatch,
  displayCode,
} from "./shared";

type Filter = "all" | "ceb";

const orgTypes = SYSTEM_TYPES.filter((type) => type.band === "organizations");
const cebAll = chartEntities.filter((entity) => entity.is_ceb_member);
const cebHere = organizations.filter((entity) => entity.is_ceb_member);
/** CEB members that are not organizations in the chart data (UNODC: Secretariat). */
const cebElsewhere = cebAll.filter((entity) => !organizations.includes(entity));
const otherTypes = SYSTEM_TYPES.filter((type) => type.band !== "organizations");

/** "Organizations only": no organs, grouped by type, with a CEB filter. */
export default function OrganizationsView() {
  const [filter, setFilter] = useState<Filter>("all");
  const rows = filter === "ceb" ? cebHere : organizations;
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
              count: organizations.length,
              from: "un-entities.json: organization rows",
            },
            {
              value: "ceb",
              label: "CEB members",
              count: cebHere.length,
              from: "un-entities.json: is_ceb_member = true, organization rows",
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
            The Chief Executives Board has {cebAll.length} members in the chart.{" "}
            {cebElsewhere.length === 1
              ? "One is"
              : `${cebElsewhere.length} are`}{" "}
            in another type:{" "}
            {cebElsewhere
              .map(
                (entity) =>
                  `${displayCode(entity)} (${SYSTEM_TYPES.find((t) => t.id === classify(entity))!.label})`,
              )
              .join(", ")}
            .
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
