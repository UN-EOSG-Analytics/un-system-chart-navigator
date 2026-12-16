#!/usr/bin/env node
/**
 * Writes the "Get data" downloads of the PDF-entities version:
 * public/pdf-entities/un-entities.{json,csv} — the rows of
 * public/un-entities.{json,csv} whose `entity` is listed in
 * src/data/pdf-entities.json (the same set the chart shows as entries).
 *
 * Run from next.config.ts on every `next dev` / `next build`, so the files
 * always follow the nightly data refresh. Output is gitignored. The raw,
 * unfiltered files stay in public/ (the data pipeline writes them) but are
 * not linked from the page.
 *
 * Only what the page shows goes into the downloads: the columns in SHOWN
 * that the build's profile shows (config/site-variants.mjs, SITE_VARIANT;
 * the public one has no CEB view and fewer links), and a link only where the
 * sidebar shows it (a value starting "https").
 * A column missing from the data stops the script. Three columns are added
 * from generated data, as the sidebar shows them: mandate_registry_link,
 * openun_link, results_link (scripts/tool-link-urls.js builds the same URLs as
 * src/lib/toolLinks.ts; tests/unit/toolLinks.test.ts compares the two).
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const list = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/pdf-entities.json"), "utf8"),
);
const keep = new Set(list.entries.map((entry) => entry.id));

// The columns the page shows: the chip and title, the facts, the placement
// on the chart, the CEB view, the notes, and the sidebar's links
const ALL_SHOWN = [
  "entity",
  "entity_long",
  "un_principal_organ",
  "category",
  "subcategory",
  "entity_headquarters",
  "is_ceb_member",
  "entity_footnotes",
  "entity_link",
  "annual_reports_link",
  "entity_custom_mandate_registry",
  "budget_financial_reporting_link",
  "transparency_portal_link",
  "strategic_plan_link",
  "results_framework_link",
  "organizational_chart_link",
  "entity_data_page",
  "entity_news_page",
  "entity_branding_page",
  "entity_careers_page",
  "socials_linkedin",
  "socials_twitter",
  "socials_instagram",
];
// The profile's columns: the public profile has no CEB view, and its sidebar
// links only the official website and the transparency portal
const { PROFILES, resolveSiteVariant } = require("../config/site-variants.mjs");
const features = PROFILES[resolveSiteVariant(process.env)];
const EXTENDED_ONLY = new Set([
  ...(features.viewControl ? [] : ["is_ceb_member"]),
  ...(features.headquarters ? [] : ["entity_headquarters"]),
  ...(features.allLinks
    ? []
    : [
        "annual_reports_link",
        "entity_custom_mandate_registry",
        "budget_financial_reporting_link",
        "strategic_plan_link",
        "results_framework_link",
        "organizational_chart_link",
        "entity_data_page",
        "entity_news_page",
        "entity_branding_page",
        "entity_careers_page",
        "socials_linkedin",
        "socials_twitter",
        "socials_instagram",
      ]),
]);
const SHOWN = ALL_SHOWN.filter((column) => !EXTENDED_ONLY.has(column));
const isLink = (column) => /_link$|_page$|_registry$|^socials_/.test(column);
// As the sidebar's isValidLink: a link is shown only if it starts "https"
const shownValue = (column, value) =>
  isLink(column) && !(typeof value === "string" && value.startsWith("https"))
    ? null
    : value;
const { toolLinks } = require("./tool-link-urls");
const TOOL_COLUMNS = Object.keys(toolLinks(""));

function checkColumns(columns, file) {
  const missing = SHOWN.filter((column) => !columns.includes(column));
  if (missing.length)
    throw new Error(`${file} lacks column(s): ${missing.join(", ")}`);
}
const outDir = path.join(root, "public/pdf-entities");
fs.mkdirSync(outDir, { recursive: true });

// JSON
const rows = JSON.parse(
  fs.readFileSync(path.join(root, "public/un-entities.json"), "utf8"),
);
checkColumns(Object.keys(rows[0]), "public/un-entities.json");
const kept = rows
  .filter((row) => keep.has(row.entity))
  .map((row) =>
    Object.fromEntries([
      ...SHOWN.map((column) => [column, shownValue(column, row[column])]),
      ...Object.entries(toolLinks(row.entity)),
    ]),
  );
fs.writeFileSync(
  path.join(outDir, "un-entities.json"),
  JSON.stringify(kept, null, 2) + "\n",
);

// CSV (RFC 4180: quoted fields may hold commas, quotes and newlines)
function parseCsv(text) {
  const records = [];
  let record = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      record.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      record.push(field);
      records.push(record);
      record = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || record.length) {
    record.push(field);
    records.push(record);
  }
  return records;
}
const quote = (value) =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

const csvPath = path.join(root, "public/un-entities.csv");
if (fs.existsSync(csvPath)) {
  const [header, ...records] = parseCsv(fs.readFileSync(csvPath, "utf8"));
  checkColumns(header, "public/un-entities.csv");
  const index = SHOWN.map((column) => header.indexOf(column));
  const idColumn = header.indexOf("entity");
  const out = [
    [...SHOWN, ...TOOL_COLUMNS],
    ...records
      .filter((r) => keep.has(r[idColumn]))
      .map((r) => [
        ...index.map((i, n) => shownValue(SHOWN[n], r[i]) ?? ""),
        ...Object.values(toolLinks(r[idColumn])).map((url) => url ?? ""),
      ]),
  ];
  fs.writeFileSync(
    path.join(outDir, "un-entities.csv"),
    out.map((r) => r.map(quote).join(",")).join("\n") + "\n",
  );
}

module.exports = { kept: kept.length };
