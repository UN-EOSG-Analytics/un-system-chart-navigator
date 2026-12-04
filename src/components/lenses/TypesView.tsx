"use client";

import { Src } from "@/components/look/SourceOverlay";
import {
  buildMiniMap,
  SYSTEM_BANDS,
  SYSTEM_TYPES,
  type SystemBand,
  type SystemType,
} from "@/components/minimap/data";
import { SystemMiniMap } from "@/components/minimap/SystemMiniMap";
import { chartEntities, entitiesOfType, groupBy } from "@/lib/lenses";
import { lens } from "@/lib/styles";
import { EntityCard, LensHeader, Swatch } from "./shared";

const miniMap = buildMiniMap(chartEntities, "type");

/** Inside a type: the sub-groups that the data already has. */
function subgroupsOf(type: SystemType) {
  const rows = entitiesOfType(type.id);
  if (type.id === "secretariat")
    return groupBy(rows, (e) => e.category ?? "Departments and Offices", [
      "Departments and Offices",
    ]);
  if (type.id === "peace-operations")
    return groupBy(rows, (e) => e.category ?? "");
  if (type.id === "organ-bodies")
    return groupBy(
      rows,
      (e) =>
        `${(e.un_principal_organ ?? []).join(" and ")} · ${e.category ?? ""}`,
    );
  return [["", rows] as const];
}

/** Types with dense cards: the long lists of offices, missions and bodies. */
const DENSE = new Set(["secretariat", "peace-operations", "organ-bodies"]);

function TypeSection({ type }: { type: SystemType }) {
  const rows = entitiesOfType(type.id);
  const subgroups = subgroupsOf(type);
  const dense = DENSE.has(type.id);
  return (
    <section
      id={`type-${type.id}`}
      className={lens.section}
      aria-labelledby={`type-${type.id}-title`}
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
          <span id={`type-${type.id}-title`}>{type.label}</span>
        </Src>
        <Src
          kind="data"
          from="un-entities.json: count of rows"
          note={`Rule: ${type.rule}`}
          className={lens.sectionCount}
        >
          {rows.length}
        </Src>
      </div>
      <Src
        kind="agent"
        from="components/minimap/data.ts SYSTEM_TYPES.description"
        note={
          type.band === "organizations" && type.id.endsWith("organizations")
            ? "Paraphrase of chart footnote 3 (constants.ts)"
            : undefined
        }
        as="p"
        className={lens.sectionDesc}
      >
        {type.description}
      </Src>
      {subgroups.map(([name, list]) => (
        <div key={name}>
          {name && (
            <h4 className={lens.subTitle}>
              <Src
                kind="data"
                from="un-entities.json: un_principal_organ · category"
              >
                {name}
              </Src>
              <Src
                kind="data"
                from="un-entities.json: count of rows"
                className={lens.subCount}
              >
                {list.length}
              </Src>
            </h4>
          )}
          <div className={dense ? lens.gridDense : lens.grid}>
            {list.map((entity) => (
              <EntityCard
                key={entity.entity}
                entity={entity}
                dense={dense}
                showOrgan={!dense}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

const bands: SystemBand[] = ["organizations", "secretariat-organs"];

/** "Types at a glance": the A/80/318 annex idea on the official list. */
export default function TypesView() {
  return (
    <div className={lens.container}>
      <LensHeader
        eyebrow="The UN System by type"
        lead={`${chartEntities.length} entities`}
        leadSrc="un-entities.json: number of rows on the chart"
        rest=" of the UN System, by type"
      >
        <Src kind="agent" from="lens copy" as="p" className={lens.intro}>
          The chart lists organs, offices and organizations together. This view
          groups the same list by type: first the organizations, then the
          Secretariat, the field missions and the bodies of the principal
          organs.
        </Src>
        <Src
          kind="agent"
          from="lens copy"
          note="The grouping follows the annex 'UN system (Simplified)' of A/80/318; the types come from the chart fields un_principal_organ and category."
          as="p"
          className={lens.note}
        >
          Model: the annex of the Mandate Implementation Review (A/80/318). Each
          entity is in exactly one type, from the chart fields “principal organ”
          and “category”. No entity is added or left out.
        </Src>
      </LensHeader>

      <div className={lens.glance}>
        <div className={lens.glanceHead}>
          <Src
            kind="agent"
            from="lens copy"
            as="p"
            className={lens.glanceTitle}
          >
            At a glance
          </Src>
          <Src
            kind="agent"
            from="lens copy"
            as="p"
            className="text-xs text-slate-500"
          >
            Select a type to go to its list
          </Src>
        </div>
        <SystemMiniMap
          data={miniMap}
          hrefFor={(group) => `#type-${group.id}`}
          label={`UN System chart: ${miniMap.total} entities by type`}
          bandLabels={{
            organizations: SYSTEM_BANDS.organizations.label,
            "secretariat-organs": SYSTEM_BANDS["secretariat-organs"].label,
          }}
        />
      </div>

      {bands.map((band) => {
        const types = SYSTEM_TYPES.filter((type) => type.band === band);
        const count = types.reduce(
          (sum, type) => sum + entitiesOfType(type.id).length,
          0,
        );
        return (
          <div key={band}>
            <p className={lens.bandTitle}>
              <Src kind="agent" from="components/minimap/data.ts SYSTEM_BANDS">
                {SYSTEM_BANDS[band].label}
              </Src>
              <Src
                kind="data"
                from="un-entities.json: count of rows"
                className={lens.bandCount}
              >
                {count}
              </Src>
            </p>
            {types.map((type) => (
              <TypeSection key={type.id} type={type} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
