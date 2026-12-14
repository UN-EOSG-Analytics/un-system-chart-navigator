#!/usr/bin/env node
/**
 * Generates src/data/ceb-members.json: the entries of this version that are
 * themselves members of the UN System Chief Executives Board for Coordination
 * (CEB), from the CEB's own "Board Members" page.
 *
 *   node scripts/generate-ceb-members.js [--from <saved page.html>] [--date YYYY-MM-DD] [--check]
 *
 * Without --from the page is fetched from SOURCE_URL (date: today, UTC).
 * Every member the page lists must be mapped below (to an entry id, or to
 * null with the reason), every mapped name must stand on the page, and the
 * page's own count ("the United Nations, its 12 Funds and Programmes, the 15
 * Specialized Agencies, and 3 Related Organizations") must match; otherwise
 * nothing is written. The entry data's `is_ceb_member` column is compared and
 * any difference is reported.
 *
 * The member "UN" (the United Nations, whose executive head is the
 * Secretary-General) maps to the Secretariat's own tile ("Secretariat", an
 * organ page, not an entry): in the CEB's code lists ("UN Data Standards",
 * sheet "I UN entity"), code UN is "UN Secretariat: United Nations
 * Secretariat, including those UN Secretariat offices not specifically
 * mentioned below". Membership is not passed down: no Secretariat department
 * or office is marked; the World Bank Group is the member, not
 * IBRD, IDA or IFC; bodies the page names only as invited to meetings (UNU,
 * OHCHR, UNFCCC, UNAIDS, the regional commissions) are not members.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "src", "data", "ceb-members.json");
const SOURCE_URL = "https://unsceb.org/board-members/";

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const fail = (msg) => {
  console.error(`generate-ceb-members: ${msg}`);
  process.exit(1);
};

/** Each member as the page names it → this version's entry id (null: none). */
const MEMBERS = {
  UN: "Secretariat", // the organ's tile; not transferred to Secretariat entries
  ILO: "ILO",
  FAO: "FAO",
  UNESCO: "UNESCO",
  ICAO: "ICAO",
  WHO: "WHO",
  "World Bank Group": "WORLD BANK GROUP", // the Group; IBRD, IDA, IFC are not listed
  IMF: "IMF",
  UPU: "UPU",
  ITU: "ITU",
  WMO: "WMO",
  IMO: "IMO",
  WIPO: "WIPO",
  IFAD: "IFAD",
  UNIDO: "UNIDO",
  "UN Tourism": "UN Tourism",
  IAEA: "IAEA",
  WTO: "WTO",
  IOM: "IOM",
  UNCTAD: "UNCTAD",
  UNDP: "UNDP",
  UNEP: "UNEP",
  UNHCR: "UNHCR",
  UNRWA: "UNRWA",
  UNICEF: "UNICEF",
  UNFPA: "UNFPA",
  WFP: "WFP",
  UNODC: "UNODC",
  "UN-Habitat": "UN-Habitat",
  "UN Women": "UN-Women",
  UNOPS: "UNOPS",
};
const COUNT_SENTENCE =
  "the Executive Heads of the United Nations, its 12 Funds and Programmes, the 15 Specialized Agencies, and 3 Related Organizations";
const INVITED_SENTENCE =
  "These include UNU, OHCHR, UNFCCC, UNAIDS and the Regional Economic Commissions.";

function pageText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&#039;|&#39;|&rsquo;/g, "’")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function longDate(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function main() {
  const from = arg("--from");
  const html = from
    ? fs.readFileSync(from, "utf8")
    : await (await fetch(SOURCE_URL)).text();
  const date = arg("--date") || new Date().toISOString().slice(0, 10);
  const lines = pageText(html);
  const text = lines.join(" ");

  if (!text.includes(COUNT_SENTENCE)) fail("count sentence not on the page");
  if (!text.includes(INVITED_SENTENCE))
    fail("invited sentence not on the page");
  // Members are the lines naming an executive head's body: each follows a
  // title line; take every line that is a key of MEMBERS and check none is
  // missing and no unknown short name appears in the members block.
  const start = lines.findIndex((l) => l.startsWith("Under the chairmanship"));
  const end = lines.findIndex((l) => l.startsWith("Additionally,"));
  if (start < 0 || end < 0) fail("members block not found");
  const block = lines.slice(start + 1, end);
  const named = block.filter((l) => l in MEMBERS);
  const missing = Object.keys(MEMBERS).filter((m) => !named.includes(m));
  if (missing.length) fail(`not on the page: ${missing.join(", ")}`);
  // Each member is printed as: name, title, body (the title line ends the
  // previous member); a body line we do not know means the list changed
  const titles =
    /^(Secretary-General|Director-General|President|Managing Director|Administrator|Executive Director|High Commissioner|Commissioner-General)/;
  for (let i = 0; i < block.length; i++) {
    if (titles.test(block[i]) && block[i + 1] && !(block[i + 1] in MEMBERS)) {
      if (!block[i + 1].startsWith("("))
        fail(`unknown member: ${block[i + 1]}`);
    }
  }
  if (named.length !== 1 + 12 + 15 + 3)
    fail(`page lists ${named.length} members, its own count says 31`);

  const pdf = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, "src", "data", "pdf-entities.json"),
      "utf8",
    ),
  );
  // Principal organ tiles that can carry a state (organ pages, not entries)
  const ORGAN_TILES = ["Secretariat"];
  const ids = new Set([
    ...pdf.entries.map((e) => e.id),
    ...pdf.placeholders.map((p) => p.id),
    ...ORGAN_TILES,
  ]);
  const members = {};
  for (const [name, id] of Object.entries(MEMBERS)) {
    if (id === null) continue;
    if (!ids.has(id)) fail(`${name} → ${id} is not an entry of this version`);
    members[id] = name;
  }

  // Compare with the entry data's own column (report only)
  const data = JSON.parse(
    fs.readFileSync(path.join(ROOT, "public", "un-entities.json"), "utf8"),
  );
  const flagged = data
    .filter(
      (e) =>
        e.is_ceb_member && ids.has(e.entity) && !ORGAN_TILES.includes(e.entity),
    )
    .map((e) => e.entity);
  const diff = [
    ...flagged.filter((id) => !(id in members)).map((id) => `data only: ${id}`),
    ...Object.keys(members)
      .filter((id) => !flagged.includes(id) && !ORGAN_TILES.includes(id))
      .map((id) => `page only: ${id}`),
  ];

  const source = {
    title: "UN System Chief Executives Board for Coordination, Board Members",
    url: SOURCE_URL,
    date,
  };
  const line = `Member of the UN System Chief Executives Board for Coordination (unsceb.org/board-members, as at ${longDate(date)}).`;
  const out = {
    _about:
      "Generated by scripts/generate-ceb-members.js from the CEB's Board Members page; do not edit by hand.",
    source,
    line,
    members: Object.fromEntries(
      Object.keys(members)
        .sort()
        .map((id) => [id, members[id]]),
    ),
  };
  const json = `${JSON.stringify(out, null, 2)}\n`;
  const summary = `${Object.keys(members).length} entries and tiles are CEB members (page: ${named.length} members; the United Nations: the Secretariat tile)${diff.length ? `; differs from is_ceb_member: ${diff.join(", ")}` : "; agrees with is_ceb_member"}`;
  if (process.argv.includes("--check")) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (cur !== json) fail(`${path.relative(ROOT, OUT)} is out of date`);
    console.log(`${summary} (up to date)`);
  } else {
    fs.writeFileSync(OUT, json);
    console.log(`${summary} -> ${path.relative(ROOT, OUT)}`);
  }
}

main();
