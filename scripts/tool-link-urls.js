/**
 * The URLs of the sidebar's links to the sibling UN tools, for the "Get data"
 * files (scripts/generate-pdf-data.js). The same URLs as src/lib/toolLinks.ts
 * builds; tests/unit/toolLinks.test.ts checks that the two agree. No side
 * effects: it only reads the generated data.
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const readData = (file) =>
  JSON.parse(fs.readFileSync(path.join(root, "src/data", file), "utf8"));
const mandates = readData("mandate-registry.json").entries;
const tools = readData("tool-links.json");
function toolLinks(id) {
  const mandate = mandates[id];
  const openun = tools.openun[id];
  const results = tools.results[id];
  const site = tools.sources;
  return {
    mandate_registry_link: mandate
      ? `https://mandates.un.org/secretariat?entity=${encodeURIComponent(mandate)}`
      : null,
    openun_link: !openun
      ? null
      : openun.page === "system"
        ? `${site.openun.site}/system/organizations/#entity=${encodeURIComponent(openun.code)}`
        : `${site.openun.site}/secretariat/#secretariat-entity=${encodeURIComponent(openun.code)}`,
    results_link: results
      ? `${site.results.site}/secretariat/results/?${results.param}=${results.value}`
      : null,
  };
}

module.exports = { toolLinks };
