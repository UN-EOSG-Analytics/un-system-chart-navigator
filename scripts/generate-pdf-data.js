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
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const list = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/pdf-entities.json"), "utf8"),
);
const keep = new Set(list.entries.map((entry) => entry.id));
const outDir = path.join(root, "public/pdf-entities");
fs.mkdirSync(outDir, { recursive: true });

// JSON
const rows = JSON.parse(
  fs.readFileSync(path.join(root, "public/un-entities.json"), "utf8"),
);
const kept = rows.filter((row) => keep.has(row.entity));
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
  const idColumn = header.indexOf("entity");
  const out = [header, ...records.filter((r) => keep.has(r[idColumn]))];
  fs.writeFileSync(
    path.join(outDir, "un-entities.csv"),
    out.map((r) => r.map(quote).join(",")).join("\n") + "\n",
  );
}

module.exports = { kept: kept.length };
