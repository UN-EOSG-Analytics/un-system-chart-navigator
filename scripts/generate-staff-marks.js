#!/usr/bin/env node
/**
 * Generates src/data/staff-marks.json: for every entry of this version (data
 * entries, placeholders and list-heading pages), whether a document reports
 * staff or expenses for it, and the sourced lines that say so. That file is
 * for internal checking only (Vitest, review); the site imports
 * src/data/staff-states.json, written alongside it, which holds the state of
 * each entry and nothing else, so no sourced line reaches the browser.
 *
 *   node scripts/generate-staff-marks.js [--from <legal-review dir>] [--check]
 *
 * The rule and its lines are those of the chart-marks export on the legal
 * review branch (docs/legal-review/tools/export_chart_marks.py; its output
 * src/data/chart-marks.json), reused as they are. An entry is marked if a
 * document reports staff or expenses (1) under its own name (A/81/408, table
 * 3A; CEB/2026/HLCM/HR/18, table 1A; A/80/508, annex, table 1.B), (2) under
 * "United Nations" for items the Chart lists under the Secretariat or places
 * there by note 6, or (3) its own Articles of Agreement provide for an annual
 * report containing an audited statement of its accounts.
 *
 * A fourth source is used only where those three documents are silent: the
 * CEB's personnel data set (CEB_WEB below; web data, not an issued document).
 * An entry the three documents give nothing for is marked when that data set
 * has a row under its own name for the latest year; every such row is listed
 * in WEB_MARKED, so a new match stops the generator instead of marking
 * silently.
 *
 * Entries that the chart-marks export has no record for (the Main Committees,
 * the peacekeeping operations, the offices of note 7, the International Court
 * of Justice) are composed here from rows of the same documents. Nothing is
 * written unless every quoted span of every line, and every row used, is
 * found in the cached source texts (docs/legal-review/sources/*.txt), and
 * every name said to have no row is absent from them.
 *
 * One principal organ tile carries a state too: the Secretariat (an organ
 * page, not an entry; its tile and sidebar follow the views). Its lines are
 * composed here from A/80/508 (the Secretariat's total staff population) and
 * the A/81/408 row "United Nations", whose operations comprise the core
 * operations of the Secretariat (A/81/5 (Vol. I)).
 *
 * The legal-review directory is not part of this branch: pass it with --from
 * or LEGAL_REVIEW_DIR (default: ../un-system-chart-navigator/docs/legal-review
 * next to this checkout). --check compares instead of writing.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "src", "data", "staff-marks.json");
const STATES_OUT = path.join(ROOT, "src", "data", "staff-states.json");

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const LR = path.resolve(
  arg("--from") ||
    process.env.LEGAL_REVIEW_DIR ||
    path.join(ROOT, "..", "un-system-chart-navigator", "docs", "legal-review"),
);
const MARKS = path.join(LR, "..", "..", "src", "data", "chart-marks.json");
const COVERAGE = path.join(LR, "research", "coverage.json");
const SOURCES = path.join(LR, "sources");

const fail = (msg) => {
  console.error(`generate-staff-marks: ${msg}`);
  process.exit(1);
};

for (const f of [MARKS, COVERAGE, SOURCES]) {
  if (!fs.existsSync(f)) fail(`missing ${f} (pass --from <legal-review dir>)`);
}

/** Whitespace-normalised text with soft hyphen breaks closed up (as the export's norm()). */
function norm(text) {
  return text
    .replace(/­/g, "")
    .replace(/‑/g, "-")
    .replace(/\s+/g, " ")
    .replace(/(\w) -(\w)/g, "$1-$2");
}

const cache = new Map();
function source(name) {
  if (!cache.has(name)) {
    cache.set(
      name,
      norm(fs.readFileSync(path.join(SOURCES, `${name}.txt`), "utf8")),
    );
  }
  return cache.get(name);
}

/** The documents the lines quote. */
const QUOTED_IN = [
  "web_ceb_hr_organization_csv_2026-10",
  "A_81_408",
  "A_81_5_Vol.I",
  "CEB_2026_HLCM_HR_18",
  "A_80_508",
  "web_unsceb_data_standards_pdf",
  "un_system_chart_2025_03",
  "ext_IMF_Articles_of_Agreement",
  "ext_IBRD_Articles_artV_web",
  "ext_IDA_Articles_of_Agreement",
  "ext_IFC_Articles_of_Agreement",
];

function requireIn(name, span) {
  if (!source(name).includes(norm(span))) {
    fail(`not found in sources/${name}.txt: ${JSON.stringify(span)}`);
  }
}

/** Every “…” span of a line must stand in one of the quoted documents. */
function checkQuotes(id, line) {
  for (const m of line.matchAll(/“([^”]+)”/g)) {
    const span = norm(m[1]);
    if (!QUOTED_IN.some((n) => source(n).includes(span))) {
      fail(`${id}: quoted span not in sources: ${JSON.stringify(m[1])}`);
    }
  }
}

// ─── Lines composed here, from the export's own wording ─────────────────────

const EXPENSES_REF = "A/81/408, table 3A";
const CEB_REF = "CEB/2026/HLCM/HR/18, table 1A";
const A80_REF = "A/80/508, annex, table 1.B";
const A80_DATE = "31 December 2024";
const UNMARKED_LINE = `No row in ${EXPENSES_REF}; no line in ${CEB_REF}; no entry in ${A80_REF}.`;

/** Digit groups written with commas, as the export writes them. */
const number = (printed) =>
  Number(printed.replace(/[\s,]/g, "")).toLocaleString("en-US");

/**
 * A/80/508, annex, table 1.B rows (2020–2024, as printed). The row must stand
 * in the source exactly so; the line gives the 2024 figure.
 */
const A80_ROWS = {
  "Ethics Office": ["ETHICS", ["11", "13", "13", "10", "13"]],
  OAJ: ["OAJ", ["49", "51", "48", "44", "41"]],
  UNOMS: ["UNOMS", ["28", "26", "31", "32", "30"]],
  MINURSO: ["MINURSO", ["234", "214", "224", "230", "227"]],
  MINUSCA: ["MINUSCA", ["1 237", "1 209", "1 200", "1 265", "1 301"]],
  MONUSCO: ["MONUSCO", ["2 304", "2 215", "2 147", "2 137", "1 748"]],
  UNDOF: ["UNDOF", ["123", "136", "136", "132", "130"]],
  UNFICYP: ["UNFICYP", ["160", "164", "158", "157", "155"]],
  UNIFIL: ["UNIFIL", ["811", "794", "790", "803", "785"]],
  UNISFA: ["UNISFA", ["259", "262", "287", "297", "298"]],
  UNMIK: ["UNMIK", ["309", "315", "311", "305", "306"]],
  UNMISS: ["UNMISS", ["2 253", "2 242", "2 266", "2 296", "2 270"]],
  UNMOGIP: ["UNMOGIP", ["67", "68", "67", "69", "70"]],
  UNTSO: ["UNTSO", ["214", "211", "200", "206", "211"]],
};

function a80Line(id) {
  const [entry, years] = A80_ROWS[id];
  requireIn("A_80_508", `${entry} ${years.join(" ")}`);
  return `All-staff population of the Secretariat as at ${A80_DATE}: ${number(years[4])} (${A80_REF}, “${entry}”).`;
}

/** Staff line from a coverage.json staff record (CEB table 1A), as the export composes it. */
function cebLine(staff) {
  if (!staff.source.startsWith("CEB/2026/HLCM/HR/18")) {
    fail(`unexpected staff source ${staff.source}`);
  }
  requireIn(
    "CEB_2026_HLCM_HR_18",
    "with appointments for a period of one year or more as at 31 December 2025",
  );
  return `Staff with appointments for a period of one year or more as at ${staff.date}: ${number(staff.number_as_printed)} (${CEB_REF}, “${staff.entry_name}”).`;
}

/** Names with no row: absent from all three documents. */
function unmarked(id, names) {
  for (const name of names) {
    for (const doc of ["A_81_408", "CEB_2026_HLCM_HR_18", "A_80_508"]) {
      if (source(doc).includes(name)) {
        fail(`${id}: "${name}" occurs in sources/${doc}.txt; check for a row`);
      }
    }
  }
  return { state: "not", lines: [UNMARKED_LINE], basis: "none" };
}

// ─── Mapping ────────────────────────────────────────────────────────────────

const marks = JSON.parse(fs.readFileSync(MARKS, "utf8")).items;
const coverage = Object.fromEntries(
  JSON.parse(fs.readFileSync(COVERAGE, "utf8")).items.map((i) => [i.id, i]),
);
const pdf = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "data", "pdf-entities.json"), "utf8"),
);

/** This version's ids that the chart-marks export keys differently (none
 *  since the UNAIDS record replaced the UNAIDS PCB one). */
const MARKS_ID = {};

const MAIN_COMMITTEES = [
  "First Committee",
  "Second Committee",
  "Third Committee",
  "Fourth Committee",
  "Fifth Committee",
  "Sixth Committee",
];

function composed(id) {
  if (MAIN_COMMITTEES.includes(id)) {
    // As the class item "Main Committees" in the export: no row, line, entry
    return unmarked(id, [id, "Main Committee"]);
  }
  if (A80_ROWS[id]) {
    return { state: "marked", lines: [a80Line(id)], basis: "own name" };
  }
  if (id === "ICJ") {
    // A principal-organ heading on the Chart, so not in the export; its own
    // CEB line (coverage.json) meets clause 1
    const it = coverage.ICJ;
    if (!it?.staff) fail("ICJ: no staff record in coverage.json");
    requireIn("CEB_2026_HLCM_HR_18", it.staff.entry_name);
    return { state: "marked", lines: [cebLine(it.staff)], basis: "own name" };
  }
  return null;
}

function fromMarks(id) {
  const rec = marks[MARKS_ID[id] ?? id];
  if (!rec) return null;
  return { state: rec.state, lines: [...rec.lines], basis: "chart-marks" };
}

/**
 * List cards stand for a list of bodies; their state is that of the bodies
 * the documents report under their own names.
 *
 * - Special political missions: each mission has an entry of its own in
 *   A/80/508, annex, table 1.B; A/81/5 (Vol. I) names the five below as
 *   special political missions. Marked.
 * - Sanctions Committees, the standing committees and ad hoc bodies (General
 *   Assembly, Security Council) and ECOSOC's other bodies: committees of
 *   Member States or of experts, with no row, line or entry under their names
 *   (checked as for any unmarked entry). Not marked. Where Secretariat teams
 *   that serve some of them have entries of their own, a second line says so;
 *   it does not mark the card.
 */
const SPM_ROWS = {
  UNAMA: ["1 055", "1 007", "971", "931", "920"],
  UNSMIL: ["212", "223", "267", "294", "312"],
  UNVMC: ["251", "255", "268", "286", "285"],
  UNTMIS: ["–", "–", "–", "–", "262"],
  UNMHA: ["75", "90", "115", "120", "122"],
};

function listCard(id) {
  if (id === "Special political missions") {
    const rows = Object.entries(SPM_ROWS).map(([entry, years]) => {
      requireIn("A_80_508", `${entry} ${years.join(" ")}`);
      return `“${entry}” ${number(years[4])}`;
    });
    const named =
      "special political missions under section 3, Political affairs";
    requireIn("A_81_5_Vol.I", named);
    for (const name of [
      "United Nations Assistance Mission in Afghanistan",
      "United Nations Transitional Assistance Mission in Somalia",
      "United Nations Verification Mission in Colombia",
      "United Nations Mission to Support the Hudaydah Agreement",
      "United Nations Support Mission in Libya",
    ])
      requireIn("A_81_5_Vol.I", name);
    return {
      state: "marked",
      lines: [
        `All-staff population of the Secretariat as at ${A80_DATE}, by mission: ${listWords(rows)} (${A80_REF}).`,
        `A/81/5 (Vol. I) reports their expenditure among the “${named}”.`,
      ],
      basis: "own name",
    };
  }
  const names = {
    "Sanctions Committees": ["Sanctions Committee", "anctions committee"],
    "GA standing committees and ad hoc bodies": [
      "Standing committees",
      "ad hoc bodies",
    ],
    "SC standing committees and ad hoc bodies": [
      "Standing committees",
      "ad hoc bodies",
    ],
    Other: ["Other Bodies"],
  }[id];
  if (!names) fail(`${id}: list card without a rule; add it to listCard()`);
  const rec = unmarked(id, names);
  const served = {
    "Sanctions Committees": [
      "ATSMT",
      "OMBUD",
      "GOE-DRC",
      "POE-CAR",
      "POE-DPRK",
      "POE-HAITI",
      "POE-LIBYA",
      "POE-S.SUDAN",
      "POE-SOM",
      "POE-SUDAN",
      "POE-YEMEN",
    ],
    "GA standing committees and ad hoc bodies": ["ACABQ-SEC"],
  }[id];
  if (served) {
    for (const entry of served) requireIn("A_80_508", entry);
    rec.lines.push(
      `Secretariat teams that serve some of these bodies have entries of their own in ${A80_REF}: ${listWords(served.map((e) => `“${e}”`))}.`,
    );
  }
  return rec;
}

const listWords = (items) =>
  items.length <= 1
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

// ─── Fourth source: CEB personnel data (web) ─────────────────────────────────

/**
 * The CEB's HR data set "organization.csv" (staff by organization, per year),
 * listed on its Data Download page. The copy used is the legal review's
 * sources/web_ceb_hr_organization_csv_2026-10.txt; it is checked against the
 * hash of the copy fetched on `fetched` (BOM, CR and trailing newlines
 * removed before hashing, so both copies hash alike).
 */
const CEB_WEB = {
  file: "web_ceb_hr_organization_csv_2026-10",
  url: "https://unsceb.org/assets/data/HR/organization.csv",
  listedOn: "https://unsceb.org/data-download",
  fetched: "14 December 2026",
  sha256: "20e4fabf5bcb8b547a4eb82ac9d12461f2972c364fc1b2d1becd734e7dd89cc3",
  year: "2025",
};

const cebWebText = () =>
  fs
    .readFileSync(path.join(SOURCES, `${CEB_WEB.file}.txt`), "utf8")
    .replace(/^\uFEFF/, "")
    .replace(/\r/g, "")
    .replace(/\n+$/, "");

const cebWebHash = require("crypto")
  .createHash("sha256")
  .update(cebWebText())
  .digest("hex");
if (process.argv.includes("--print-ceb-web-hash")) {
  console.log(cebWebHash);
  process.exit(0);
}
if (cebWebHash !== CEB_WEB.sha256) {
  fail(
    `sources/${CEB_WEB.file}.txt does not match the copy fetched on ${CEB_WEB.fetched} (sha256 ${cebWebHash})`,
  );
}

const cebWebRows = cebWebText()
  .split("\n")
  .slice(1)
  .map((l) => l.split(","))
  .filter(([year]) => year === CEB_WEB.year);

/** The latest-year row under an id's own name: ORG=id, or ORG=UN, ENTITY=id. */
const cebWebRow = (id) =>
  cebWebRows.find(
    ([, org, entity]) =>
      (org === id && entity === "NA") || (org === "UN" && entity === id),
  );

/**
 * Entries the three documents are silent on that the data set gives under
 * their own name, reviewed and admitted (decision of 14 December 2026: JIU).
 */
const WEB_MARKED = ["JIU"];

function cebWebLine(row) {
  const printed = row.join(",");
  return `Staff as at 31 December ${CEB_WEB.year}: ${number(row[3])} (CEB personnel data, unsceb.org/data-download, fetched ${CEB_WEB.fetched}, row “${printed}”).`;
}

const entries = {};
for (const e of pdf.entries) {
  const rec = fromMarks(e.id) ?? composed(e.id);
  if (!rec) fail(`${e.id}: no record; add it to the mapping`);
  entries[e.id] = rec;
}
for (const p of pdf.placeholders) {
  const id = p.id;
  // List cards: the bodies the card stands for (listCard); bodies
  // (IRMCT, IBRD, IDA, IFC): the export's record
  const rec = /list card/i.test(p.note ?? "") ? listCard(id) : fromMarks(id);
  if (!rec) fail(`${id}: no record for a body placeholder`);
  entries[id] = rec;
}

// Principal organ tiles with a state of their own (organ pages, not entries)
{
  const total =
    "The total population of Secretariat staff as at 31 December 2024 was 35,231";
  requireIn("A_80_508", total);
  requireIn("A_81_408", "7 440 790");
  requireIn(
    "A_81_5_Vol.I",
    "The operations of the United Nations, as reported in volume I, comprise the core operations of the Secretariat",
  );
  entries.Secretariat = {
    state: "marked",
    lines: [
      `The Secretariat as a whole: “${total}” (A/80/508, para. 32).`,
      `${EXPENSES_REF}, row “United Nations” (US$ 7,440,790 thousand in 2025): the operations reported in A/81/5 (Vol. I), which “comprise the core operations of the Secretariat” (A/81/5 (Vol. I), note 1, para. 4).`,
    ],
    basis: "organ tile",
  };
}

const FORBIDDEN =
  /organi[sz]ation|entity|entities|operational|autonomous|separate|\bunits?\b/i;
// Fourth source, only where the three documents give nothing
for (const [id, rec] of Object.entries(entries)) {
  if (rec.state !== "not") continue;
  const row = cebWebRow(id);
  if (!row) continue;
  if (!WEB_MARKED.includes(id)) {
    fail(
      `${id}: the CEB personnel data has a row under its own name (${row.join(",")}); review it and add it to WEB_MARKED, or decide otherwise`,
    );
  }
  entries[id] = {
    state: "marked",
    lines: [cebWebLine(row)],
    basis: "ceb web data",
  };
}
for (const id of WEB_MARKED)
  if (entries[id]?.basis !== "ceb web data")
    fail(`${id}: in WEB_MARKED but not marked from the CEB personnel data`);

for (const [id, rec] of Object.entries(entries)) {
  for (const line of rec.lines) {
    checkQuotes(id, line);
    const bare = line.replace("“Reporting Entity”", "");
    if (FORBIDDEN.test(bare)) fail(`${id}: forbidden word in ${line}`);
    if (!/[.”]$/.test(line)) fail(`${id}: line without a full stop: ${line}`);
  }
  delete rec.basis;
}

const out = {
  _about:
    "Generated by scripts/generate-staff-marks.js from the legal review's chart-marks.json and coverage.json; every quoted span checked against its sources. Do not edit by hand.",
  entries: Object.fromEntries(
    Object.keys(entries)
      .sort()
      .map((k) => [k, entries[k]]),
  ),
};
const text = `${JSON.stringify(out, null, 2)}\n`;
const states = {
  _about:
    "Generated by scripts/generate-staff-marks.js: the state of each entry in staff-marks.json, the only staff data the site loads. Do not edit by hand.",
  entries: Object.fromEntries(
    Object.entries(out.entries).map(([k, rec]) => [k, rec.state]),
  ),
};
const statesText = `${JSON.stringify(states, null, 2)}\n`;
const count = (s) => Object.values(entries).filter((r) => r.state === s).length;
const summary = `${Object.keys(entries).length} entries: ${count("marked")} marked, ${count("not")} not marked, ${count("neither")} neither`;

const files = [
  [OUT, text],
  [STATES_OUT, statesText],
];
if (process.argv.includes("--check")) {
  for (const [file, content] of files) {
    const cur = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    if (cur !== content) fail(`${path.relative(ROOT, file)} is out of date`);
  }
  console.log(`${summary} (up to date)`);
} else {
  for (const [file, content] of files) fs.writeFileSync(file, content);
  console.log(
    `${summary} -> ${files.map(([f]) => path.relative(ROOT, f)).join(", ")}`,
  );
}
