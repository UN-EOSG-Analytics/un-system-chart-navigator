#!/usr/bin/env node
/**
 * Removes from the static export (out/) the data files that are not to be
 * published: the full pipeline output, with columns the page does not show,
 * and the link-check results. The site reads them at build time; the "Get
 * data" downloads are public/pdf-entities/ (scripts/generate-pdf-data.js).
 * Runs after `next build` (package.json). Fails if out/ is missing or a file
 * it expects is not there, so a renamed file cannot slip through.
 */
const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "..", "out");
const UNPUBLISHED = [
  "un-entities.json",
  "un-entities.csv",
  "un-entities.xlsx",
  "entity_link_verification_results.json",
];

if (!fs.existsSync(out)) throw new Error(`${out} is missing: run next build`);
for (const file of UNPUBLISHED) {
  const target = path.join(out, file);
  if (!fs.existsSync(target))
    throw new Error(`${file} is not in out/: update UNPUBLISHED`);
  fs.rmSync(target);
}
console.log(`prune-export: removed ${UNPUBLISHED.join(", ")} from out/`);
