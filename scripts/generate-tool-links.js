#!/usr/bin/env node
/**
 * Generates src/data/tool-links.json: for each entry of this version, where
 * it has a page on OpenUN (finances) and on UN Results (Secretariat results).
 * The sidebar and the "Get data" files link only the entries listed here
 * (src/lib/toolLinks.ts builds the URLs).
 *
 *   node scripts/generate-tool-links.js [--check]
 *
 * Sources (both preview deployments, read as published). The links go to
 * the public hosts (OPENUN_SITE, RESULTS_SITE), which are to get the same
 * content and routes; read DATA from the public hosts once they have it.
 *
 * OpenUN — https://open.un-two-zero.org/data/
 *   - secretariat-overview-<year>.json (year: manifest.json's
 *     secretariatOverview default): Secretariat budget entities, `code`.
 *     Linked as /secretariat/#secretariat-entity=<code>.
 *   - entity-spending-<y>.json and entity-revenue-<y>.json, y = the
 *     entitySpending default and the year before: organizations with
 *     financial data. Linked as /system/organizations/#entity=<code>.
 *     (entities.json is not used: it lists the Chart's bodies too, such as
 *     the Main Committees, whose OpenUN panel has no figures.)
 *   An entry under the Secretariat links to its Secretariat page; any other
 *   entry to its organization page if it has financial data, else to a
 *   Secretariat page if it has one (missions, regional commissions,
 *   research institutes); else it gets no link.
 *
 * UN Results — https://results.un-two-zero.org/secretariat/results/
 *   The page's embedded data: each office id ("desa") with its code, its
 *   budget section ("9:desa") and its programme units ("desa:9-sp-1", or
 *   only "jiu:entity"). An office with subprogrammes in its section has an
 *   office panel: ?office=<section>:<id>. Any other office has one unit
 *   panel: ?programme=<id>:entity (?office= for it fails on that site:
 *   "No office panel for jiu in budget section 31"). Peacekeeping missions
 *   are not on that page.
 *
 * Entries match codes ignoring case and punctuation, then through the entry's
 * own `entity_aliases`, then through ALIASES below. With --check nothing is
 * written; differences are reported and the exit code is 1.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "src", "data", "tool-links.json");
// Where the data is read from (the preview deployments)
const OPENUN = "https://open.un-two-zero.org";
const RESULTS = "https://results.un-two-zero.org";
// Where the links go
const OPENUN_SITE = "https://open.un.org";
const RESULTS_SITE = "https://results.un.org";

// Display-only cards (constants.ts placeholderEntities) that are bodies
// OpenUN has figures for; they are not in pdf-entities.json
const EXTRA_IDS = ["IRMCT"];

// Entry id -> the other site's code, where the two differ beyond case and
// punctuation and the entry's own aliases do not give it
const ALIASES = {
  openun: {
    "Ethics Office": "EO",
    "UN Youth": "UNYO",
    "SRSG-CAAC": "OSRSG-CAAC",
    "SRSG-SVC": "OSRSG-SVC",
    "SRSG-VAC": "OSRSG-VAC",
  },
  results: {
    "Ethics Office": "eo",
    "UN Youth": "unyo",
    "SRSG-CAAC": "osrsg-caac",
    "SRSG-SVC": "osrsg-svc",
    "SRSG-VAC": "osrsg-vac",
  },
};

// Results offices whose panel crashes the results site (checked in a browser,
// 16 Dec 2026): it throws "No mandates for <unit>, and none for its office".
// Not linked until that site handles them; remove an id here once it does
const RESULTS_BROKEN = {
  rcs: "No mandates for rcs:entity, and none for its office (1:rcs)",
  icj: "No mandates for icj:entity, and none for its office (7:icj)",
};

const fail = (msg) => {
  console.error(`generate-tool-links: ${msg}`);
  process.exit(1);
};
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

async function get(url, as) {
  const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) fail(`${url}: HTTP ${res.status}`);
  return as === "text" ? res.text() : res.json();
}

function aliasesOf(row) {
  const raw = row && row.entity_aliases;
  if (!raw) return [];
  return String(raw)
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((s) => s.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

/** The code in `codes` (normalized -> code) for an entry, or undefined */
function match(id, row, codes, aliases) {
  if (aliases[id]) return codes.get(norm(aliases[id]));
  for (const name of [id, ...aliasesOf(row)]) {
    const code = codes.get(norm(name));
    if (code) return code;
  }
  return undefined;
}

async function main() {
  const check = process.argv.includes("--check");
  const list = JSON.parse(
    fs.readFileSync(path.join(ROOT, "src/data/pdf-entities.json"), "utf8"),
  );
  const ids = [...list.entries.map((e) => e.id), ...EXTRA_IDS];
  const rows = new Map(
    JSON.parse(
      fs.readFileSync(path.join(ROOT, "public/un-entities.json"), "utf8"),
    ).map((r) => [r.entity, r]),
  );

  // OpenUN
  const manifest = await get(`${OPENUN}/data/manifest.json`);
  const secYear = manifest.secretariatOverview?.default;
  const finYear = manifest.entitySpending?.default;
  if (!secYear || !finYear) fail("manifest.json lacks default years");
  const overview = await get(
    `${OPENUN}/data/secretariat-overview-${secYear}.json`,
  );
  const secCodes = new Map(
    overview.entities.map((e) => [norm(e.code), e.code]),
  );
  const finYears = [finYear - 1, finYear];
  const withFigures = new Set();
  for (const y of finYears) {
    for (const r of await get(`${OPENUN}/data/entity-spending-${y}.json`))
      if (r.amount > 0) withFigures.add(r.entity);
    const revenue = await get(`${OPENUN}/data/entity-revenue-${y}.json`);
    for (const [code, v] of Object.entries(revenue))
      if (v.total > 0) withFigures.add(code);
  }
  const finCodes = new Map([...withFigures].map((c) => [norm(c), c]));

  // UN Results
  const html = (
    await get(`${RESULTS}/secretariat/results/`, "text")
  ).replaceAll('\\"', '"');
  const offices = new Map();
  for (const [, id, code] of html.matchAll(
    /"([a-z0-9-]+)":\{"id":"\1","code":"([^"]+)"/g,
  ))
    offices.set(id, code);
  const sections = new Map();
  for (const [, section, id] of html.matchAll(
    /"(\d{1,2}[A-Z]?):([a-z0-9-]+)"/g,
  )) {
    if (!offices.has(id)) continue;
    if (sections.has(id) && sections.get(id) !== section)
      fail(`office ${id} is in two budget sections`);
    sections.set(id, section);
  }
  if (offices.size < 50) fail(`only ${offices.size} offices found on results`);
  const unitKeys = new Set(
    [...html.matchAll(/"key":"([^"]+)","entityId":"[a-z0-9-]+"/g)].map(
      (m) => m[1],
    ),
  );
  /** The results URL query for an office: its office or its unit panel */
  function resultsQuery(office) {
    const section = sections.get(office);
    if (!section) fail(`office ${office} has no budget section`);
    const subprogramme = `${office}:${section}-sp-`.toLowerCase();
    if ([...unitKeys].some((k) => k.toLowerCase().startsWith(subprogramme)))
      return { param: "office", value: `${section}:${office}` };
    if (!unitKeys.has(`${office}:entity`))
      fail(`office ${office} has neither subprogrammes nor an entity unit`);
    return { param: "programme", value: `${office}:entity` };
  }
  const resultIds = new Map(
    [...offices.keys()].flatMap((id) => [
      [norm(id), id],
      [norm(offices.get(id)), id],
    ]),
  );

  const openun = {};
  const results = {};
  for (const id of ids) {
    const row = rows.get(id);
    const underSecretariat = JSON.stringify(
      row?.un_principal_organ ?? "",
    ).includes("Secretariat");
    const sec = match(id, row, secCodes, ALIASES.openun);
    const fin = match(id, row, finCodes, ALIASES.openun);
    if (ALIASES.openun[id] && !sec && !fin)
      fail(`alias ${id} -> ${ALIASES.openun[id]} is not an OpenUN code`);
    if (underSecretariat && sec)
      openun[id] = { page: "secretariat", code: sec };
    else if (fin) openun[id] = { page: "system", code: fin };
    else if (sec) openun[id] = { page: "secretariat", code: sec };

    const office = match(id, row, resultIds, ALIASES.results);
    if (ALIASES.results[id] && !office)
      fail(`alias ${id} -> ${ALIASES.results[id]} is not a results office`);
    if (office && !RESULTS_BROKEN[office]) results[id] = resultsQuery(office);
  }

  const out = {
    _comment:
      "Generated by scripts/generate-tool-links.js — do not edit by hand.",
    sources: {
      openun: {
        site: OPENUN_SITE,
        dataFrom: OPENUN,
        secretariatOverviewYear: secYear,
        financialYears: finYears,
      },
      results: {
        site: RESULTS_SITE,
        dataFrom: RESULTS,
        page: "/secretariat/results/",
      },
    },
    openun,
    results,
    noOpenUn: ids.filter((id) => !openun[id]),
    noResults: ids.filter((id) => !results[id]),
    resultsBroken: RESULTS_BROKEN,
  };
  const text = JSON.stringify(out, null, 2) + "\n";
  if (check) {
    const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (old !== text) fail(`${OUT} is out of date; run without --check`);
    console.log("generate-tool-links: up to date");
    return;
  }
  fs.writeFileSync(OUT, text);
  console.log(
    `generate-tool-links: ${Object.keys(openun).length} OpenUN, ${Object.keys(results).length} results links`,
  );
}

main().catch((e) => fail(e.stack || String(e)));
