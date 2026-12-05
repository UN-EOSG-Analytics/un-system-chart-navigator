# System chart mini-map

A compact map of the UN System chart: one block per type (or per principal
organ), all blocks of equal width, and one dot stands for one entity (a
ring marks a member of the Chief Executives Board, CEB). Each dot has the
entity name as its tooltip; with `onDotSelect` each dot is a button. The
"Types at a glance" version of the chart uses it at the top
(`/?view=types`). Open UN can use it on its home page.

The folder is copy-ready. It has no imports from this repository except
`cn()` from `@/lib/utils` (clsx + tailwind-merge; Open UN has the same
helper) and needs Tailwind v4.

## Files

| File                | What it is                                                               |
| ------------------- | ------------------------------------------------------------------------ |
| `data.ts`           | Types, the classification (`classify`) and `buildMiniMap()`. No imports. |
| `SystemMiniMap.tsx` | The React component (client).                                            |
| `styles.ts`         | Tailwind class strings of the component.                                 |
| `index.ts`          | Re-exports.                                                              |

## Data shape

```ts
type MiniMapData = {
  by: "type" | "organ";
  total: number; // = number of input rows = sum of groups[].count
  groups: {
    id: string; // SystemTypeId ("funds-programmes", …) or organ name
    label: string; // "Funds and Programmes", "General Assembly", …
    color: string; // hex
    band?: "organizations" | "secretariat-organs"; // by "type" only
    count: number; // = dots.length
    dots: { code: string; name: string; ceb: boolean }[];
  }[];
};
```

Input rows need only these fields of the chart data (`public/un-entities.json`
here; `public/data/entities.json` in Open UN, filtered to
`on_display === "True"`):

```ts
type MiniMapEntityInput = {
  entity: string;
  entity_long?: string | null;
  category: string | null;
  un_principal_organ: string | string[] | null;
  is_ceb_member?: boolean | null;
};
```

`buildMiniMap()` throws when a row has no group or when the counts do not add
up. It never adds or drops a row.

## Types (`by: "type"`)

From the official fields only, first rule that matches:

| Type                                    | Rule                                                                                                 | Band               |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------ |
| Specialized Agencies                    | `un_principal_organ` contains "Specialized Agencies"                                                 | organizations      |
| Related Organizations                   | `un_principal_organ` contains "Related Organizations"                                                | organizations      |
| Funds and Programmes                    | `category` = "Funds and Programmes"                                                                  | organizations      |
| Research and Training                   | `category` = "Research and Training"                                                                 | organizations      |
| Other Entities                          | `category` = "Other Entities"                                                                        | organizations      |
| Secretariat                             | `un_principal_organ` contains "Secretariat"                                                          | secretariat-organs |
| Peace operations and political missions | `category` = "Peacekeeping Operations" or "Special Political Missions and Other Political Presences" | secretariat-organs |
| Bodies of the principal organs          | all other rows                                                                                       | secretariat-organs |

The model is the annex "UN system (Simplified)" of A/80/318
(`docs/annex_un_system.png`). The annex puts research and training and other
entities into "Funds, Programmes, etc."; here they keep their own chart
category. Colours: the UN Results System colours where Results has the
type.

With `by: "organ"` the groups are the principal organs (a row with two
organs counts under its first one), plus Specialized Agencies and Related
Organizations, which the chart stores as values of `un_principal_organ`.

## Use

```tsx
import {
  buildMiniMap,
  SystemMiniMap,
  SYSTEM_BANDS,
} from "@/components/minimap";

const data = buildMiniMap(rows, "type"); // build time or module scope

<SystemMiniMap
  data={data}
  hrefFor={(group) => `https://systemchart.un.org/?view=types#type-${group.id}`}
  bandLabels={{
    organizations: SYSTEM_BANDS.organizations.label,
    "secretariat-organs": SYSTEM_BANDS["secretariat-organs"].label,
  }}
  compact
/>;
```

Props: `hrefFor` (the block titles are links) or `onSelect` (buttons) or
neither (a static figure); `onDotSelect` (each dot is a button, out of the
Tab order because the same entities are listed below the map); `selectedId`;
`compact`; `markCeb` (default true, ring on CEB dots); `label` (accessible
name); `bandLabels`; `legendExtra`.

The block counts carry `data-src-kind="data"` for the Sources overlay
(`src/components/look/SourceOverlay.tsx`).

Later this component should move into `@un-eosg/ui` with the rest of the
look.
