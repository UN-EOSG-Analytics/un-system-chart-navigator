# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**UN System Chart Navigator** — interactive static site explorer for UN System entities, [systemchart.un.org](https://systemchart.un.org).

## Tech Stack

| Layer           | Technology                                  |
| --------------- | ------------------------------------------- |
| Framework       | Next.js 16 (App Router, `output: "export"`) |
| Language        | TypeScript 5, React 19                      |
| Styling         | Tailwind CSS v4                             |
| UI primitives   | shadcn/ui (Radix UI)                        |
| Icons           | lucide-react                                |
| Font            | Roboto (via `next/font/google`)             |
| Package manager | pnpm (single package; no workspace globs)   |
| Data source     | Airtable API                                |
| Data pipeline   | Python (`uv`) — pandas, python-dotenv       |
| Deployment      | GitHub Pages (static)                       |
| Agent tooling   | `next-devtools` MCP, `agent-browser` CLI    |

## Architecture Overview

**Static Next.js app** — `output: "export"` in [next.config.ts](next.config.ts), deployed to GitHub Pages. No server-side rendering; all data is baked in at build time.

**Data flow (read-only at runtime):**

1. Python scripts fetch from Airtable → process → `public/un-entities.json`
2. [`src/lib/entities.ts`](src/lib/entities.ts) imports JSON statically at build time
3. React components consume pre-filtered entity arrays — no API calls in the browser
4. Built site is exported to `out/` and deployed to GitHub Pages

**[next.config.ts](next.config.ts) settings that shape how code must be written:**

- `output: "export"` + `images.unoptimized` — no server runtime. The repo has no middleware, no route handlers, and no server actions; don't add any.
- `trailingSlash: true` — routes are emitted as `/about/`; keep internal links consistent with that.
- **No `cacheComponents`.** It is fundamentally incompatible with `output: "export"` — enabling it fails the build with `Invariant: PPR cannot be enabled in export mode`. GitHub Pages static export is a fixed requirement, so leave out `cacheComponents`, `export const instant`, and any route segment config (`export const dynamic`/`revalidate`) that depends on it.
- `logging.browserToTerminal: true` — see the agent tooling section below.
- **Site profiles** — `SITE_VARIANT` (build time, as on results.un.org) selects a profile in [`config/site-variants.mjs`](config/site-variants.mjs): `public` (the default when unset; the deployed site, set explicitly in the deploy workflow: no view control, no Headquarters field in the sidebar, and the sidebar links only the official website, the transparency portal and the three sibling tools, no social media) or `extended` (adds the view control All · With staff · CEB members, the Headquarters field, and all links and social media). The "Get data" downloads follow the profile's columns (`generate-pdf-data.js`). `next.config.ts` resolves it once and passes `NEXT_PUBLIC_SITE_VARIANT`; code reads `siteFeatures` from `src/lib/siteVariant.ts`. Vitest and Playwright run `extended`; `tests/unit/siteVariant.test.ts` checks `public`. Run `SITE_VARIANT=extended pnpm dev` to work on the views or the extra links.

## Key Files

| File                                                   | Purpose                                                                                                                                                                               |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`src/lib/constants.ts`](src/lib/constants.ts)         | **Single source of truth** for all configuration: entity display rules, sort orders, principal organ colors, affiliated entity definitions, footnotes                                 |
| [`src/lib/entities.ts`](src/lib/entities.ts)           | `getAllEntities()`, `searchEntities()`, `getEntityBySlug()` — all entity access goes through here                                                                                     |
| [`src/types/entity.ts`](src/types/entity.ts)           | `Entity` interface — every field from Airtable/JSON                                                                                                                                   |
| [`src/lib/entityAliases.ts`](src/lib/entityAliases.ts) | Slug alias resolution for URL canonicalization (data aliases, plus governing bodies' former slugs → the entity they govern)                                                          |
| [`src/data/pdf-entities.json`](src/data/pdf-entities.json) | The data ids shown as entries (`featureFlags.pdfEntitiesOnly`): each item of the published PDF chart, the six Main Committees and the peacekeeping operations, each with the PDF item it stands under and a note where the mapping is not one-to-one. Edit by hand when a new PDF edition is adopted |
| [`src/data/staff-marks.json`](src/data/staff-marks.json) | Staff view data, **internal only**: per entry `state` (`marked` / `not` / `neither`) and sourced `lines`, for checking (Vitest, review); nothing in `src/` imports it. The site loads [`src/data/staff-states.json`](src/data/staff-states.json) (written alongside: the state of each entry, nothing else) through `getStaffState` in `src/lib/staffMarks.ts`, only to decide what "With staff" shows; staff data never appears in the panel or on the About page (its sources are documented in the generator and in `staff-marks.json`). Generated by `node scripts/generate-staff-marks.js --from <legal-review dir>` (the legal-review branch's `docs/legal-review`; `--check` compares). It reuses that branch's `chart-marks.json` lines and composes the rest (Main Committees, PKOs, note-7 offices, ICJ, and the list cards: `listCard()` — Special political missions marked from their own A/80/508 entries, the committee lists not marked) from rows of A/80/508, A/81/5 (Vol. I) and coverage.json; a fourth source, the CEB personnel data set (`CEB_WEB`, hash-checked copy), applies only where the three documents are silent and only to ids listed in `WEB_MARKED` (JIU) — any other match stops the generator; refusing to write if a quoted span or row is missing from `sources/`. The generator needs the legal-review folder, which is often not at hand: for a small change (an entry dropped from the chart) edit both files by hand, keeping them in step |
| [`src/data/ceb-members.json`](src/data/ceb-members.json) | CEB view data: member ids, the source (title, URL, date) and the sidebar line. Generated — never hand-edit: `node scripts/generate-ceb-members.js [--from page.html] [--date YYYY-MM-DD] [--check]` fetches unsceb.org/board-members (or reads a saved copy), checks the page's count and invited sentences and that every name maps to an entry of this version, and compares with `is_ceb_member`. "United Nations" (CEB code UN = the UN Secretariat) maps to the Secretariat's organ tile, not to its departments; "World Bank Group" marks only WORLD BANK GROUP |
| [`src/data/mandate-registry.json`](src/data/mandate-registry.json) | Entry id → UN Mandate Registry entity code, only for entries the registry lists citing documents for; the sidebar links those to `https://mandates.un.org/secretariat?entity=<code>` (`getMandateRegistryUrl` in `src/lib/mandateRegistry.ts`), the others get no registry link. Not from Airtable. Generated — never hand-edit: `node scripts/generate-mandate-links.js [--check]` reads the registry API (`/api/v1/reference`, then a document count per code); ids match codes ignoring case and punctuation, else through `ALIASES` (PBC → UNPC, PFII → UNPFII) |
| [`src/data/tool-links.json`](src/data/tool-links.json) | Entry id → its page on OpenUN (`page: system` → `/system/organizations/#entity=<code>`, `page: secretariat` → `/secretariat/#secretariat-entity=<code>`) and on UN Results (`?office=<section>:<id>` or `?programme=<id>:entity`), only where that site has one; the sidebar links them with the mandate registry link (`getToolLinks` in `src/lib/toolLinks.ts`), and the downloads carry them as `mandate_registry_link`, `openun_link`, `results_link` (`scripts/tool-link-urls.js`; a unit test checks both build the same URLs). Not from Airtable. The links go to `open.un.org` and `results.un.org`; the generator reads the data from the preview deployments (`*.un-two-zero.org`, `dataFrom`) until the public hosts carry the same content and routes. Generated — never hand-edit: `node scripts/generate-tool-links.js [--check]` reads the sites' published data; rules, `ALIASES` and `RESULTS_BROKEN` (offices whose panel crashes the results site) are in the script. The home page's "Further resources" cards (`furtherResources` in `constants.ts`, `FurtherResources.tsx`) link the three tools |
| [`scripts/generate-pdf-data.js`](scripts/generate-pdf-data.js) | Writes the "Get data" downloads `public/pdf-entities/un-entities.{json,csv}` (gitignored; same set as the entries, and only what the page shows: the columns in `SHOWN`, a link only where the sidebar shows it) — run from `next.config.ts` on every dev/build. The full `public/un-entities.{json,csv,xlsx}` and the link-check results are removed from `out/` after every build (`scripts/prune-export.js`), so they are not published; `entity-reference.json` stays published |
| [`src/lib/styles.ts`](src/lib/styles.ts)               | Tailwind class strings grouped by layout level (header → filters → layout → organ/category/subcategory sections → chip → modal) — visual tweaks belong here, not inline in components |
| [`public/un-entities.json`](public/un-entities.json)   | Authoritative entity data — never edit manually; always regenerate via scripts                                                                                                        |
| [`src/components/ui/`](src/components/ui/)             | shadcn/ui base components — **do not edit directly** (`.prettierignore` skips them: the @un-eosg/ui tokens change the class sorter's order there)                                    |
| `@un-eosg/ui` (package)                                | The shared EOSG design system, consumed as a package (`github:UN-EOSG-Analytics/ui#<commit>`, pinned to a commit: the latest tag, v0.1.5, lacks the detail drawer; `transpilePackages` in `next.config.ts`). Supplies the header (`SiteHeader`, wrapped by [`Header.tsx`](src/components/Header.tsx), in the root layout, fixed), the footer (`SiteFooter`, un.org footer, wrapped by [`Footer.tsx`](src/components/Footer.tsx)), the entity panel shell (`DetailDrawer` + `DetailPanel` + `DetailPanelControls` in [`EntityModal.tsx`](src/components/EntityModal.tsx): a Radix modal dialog — focus moves in, is trapped and returns to the chip; Escape, the overlay, the close button and a swipe close it), the controls row's `SearchInput` (its clear button empties the search) and `Button`/`buttonVariants` (Expand all, PDF link), the tokens (`@un-eosg/ui/theme.css`, imported in `globals.css`) and the type scale (`@un-eosg/ui/typography`, used in `styles.ts` and the About page). Do not copy its files into the site; copy for its components (wordmark, badge, nav) lives in `siteChrome` in `constants.ts` |
| [`src/app/about/page.tsx`](src/app/about/page.tsx) | About, with the methodology as a section (`/about/#methodology`): what the chart shows, and scope and limitations (it names no view sources). Its wording lives in the page. `/methodology/` is a static redirect there (meta refresh, canonical link, client redirect keeping the anchor) |
| [`src/lib/motion.ts`](src/lib/motion.ts) | Layout motion with [Motion](https://motion.dev) (`motion/react`): chips are `ChipButton`s (`EntitiesContainer.tsx`) with a `layoutId` per entry and organ (`chipLayoutId`), so they glide between the collapsed preview and the expanded section; boxes and headings use `layout`; removals fade and shrink out through `AnimatePresence mode="popLayout"`. `MotionProvider` (in `layout.tsx`) sets the timing (`layoutTransition`, 320 ms ease-in-out), one `LayoutGroup` so sections and footers below glide too, and `reducedMotion="user"`. Chip opacity (dimming, press, exit) belongs to Motion, so the chips' CSS transition leaves it out (`entityChip.chipEase`) |

## Developer Workflows

```bash
pnpm dev          # Dev server (Turbopack)
pnpm build        # Next.js static export → out/ (includes pre-release password wrap)
pnpm typecheck    # TypeScript check (no emit)
pnpm lint         # ESLint on src/
pnpm format       # Prettier on src/

./update_data.sh  # Full data refresh: Airtable → un-entities.json (uses `uv` for Python)
# Optional extras:
uv run python/03-download_headshots.py [--force]
uv run python/verification/verify_links.py
```

- install and update packages in `package.json` via CLI not file edits (pnpm only — never npm or yarn)
- **Tests:** `pnpm test` (Vitest — unit tests for `src/lib` helpers in `tests/`) and `pnpm test:e2e` (Playwright — URL-level route matrix in `e2e/`, run against the real static export).
- **Two-track verification loop.** *Discover* with `agent-browser` against `pnpm dev` — it gives the a11y tree, React tree, and Suspense inspection that Playwright doesn't. Then *pin* every bug you find as a Vitest or Playwright case before closing it. Expect the two tools to describe the same bug differently: `agent-browser` sees dev-mode React (StrictMode double-fires effects, hydration errors print in full), while Playwright sees `out/` (no double-invoke, hydration failures arrive as minified uncaught `pageerror`s, not console messages).
- `.husky/pre-commit` runs `pnpm typecheck && pnpm lint && pnpm test` (~5s). Playwright is deliberately excluded — it needs a full `next build`.
- **Playwright must never use `pnpm build`** — that chains `scripts/encrypt-site.js`, which staticrypts every HTML file in `out/`. Use `pnpm build:test` (plain `next build`), which is what `playwright.config.ts` invokes.
- Routine dependency, pnpm, and shadcn/ui maintenance commands live in [docs/MAINTENANCE.md](docs/MAINTENANCE.md).

> **Before any Next.js work**, read the relevant doc in `node_modules/next/dist/docs/` ([AGENTS.md](AGENTS.md) rule) — this is Next.js 16 and training data lags the bundled docs.

> The `main` branch only handles the website and its data pipeline (Airtable → JSON).

**Python tooling uses `uv`** (not pip/venv). Never run Python scripts with plain `python`.

**Required `.env` variables** (Python scripts read these via `python-dotenv`):

```
# from https://airtable.com/create/tokens
AIRTABLE_API_KEY=
AIRTABLE_BASE_ID=
AIRTABLE_TABLE_ID=
```

## Agent Tooling (Development Only)

Set up per the Next.js [AI agents guide](https://nextjs.org/docs/app/guides/ai-agents). None of it is a runtime dependency — it doesn't affect the static export, CI, or the deployed site.

**Framework knowledge comes from the bundled docs** (`node_modules/next/dist/docs/`, version-matched to the installed `next`), not from skills. On the installed Next that block is **generated and re-added by `next dev`** (`node_modules/next/dist/server/lib/generate-agent-files.js`), so keep project-specific instructions **outside** the `BEGIN`/`END` markers and commit the regenerated block with your work rather than reverting it.

### Next.js MCP — `next-devtools`

Next.js 16 ships a built-in MCP endpoint at `/_next/mcp` inside the dev server. [`.mcp.json`](.mcp.json) registers the [`next-devtools-mcp`](https://github.com/vercel/next-devtools-mcp) bridge that discovers it ([guide](https://nextjs.org/docs/app/guides/mcp), mirrored at `node_modules/next/dist/docs/01-app/02-guides/mcp.md`).

**`pnpm dev` must be running** — the bridge proxies to the live dev server; with nothing on the port, tool calls come back empty.

- Prefer `get_errors` over asking what broke, or over running a full `pnpm build` just to surface a failure.
- Browser `console.*` output reaches the dev terminal via `logging.browserToTerminal` in [next.config.ts](next.config.ts); the same stream is on disk at `.next/dev/logs/next-development.log`.
- `.next/dev/lock` holds the running dev server's `pid`, `port`, and `appUrl` — **read it and reuse that server** instead of starting a second one (Next 16.3+ additionally makes a second `next dev` print the existing URL and PID rather than spawning a duplicate).
- The server is **project-scoped** in `.mcp.json`. A newly registered server only loads in a fresh agent session.

### Browser automation — `agent-browser`

[vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) — the browser's view (DOM, console, network, Web Vitals) as structured text. Installed **globally** (`npm i -g agent-browser`), deliberately not a `package.json` dependency.

**Start here:** `agent-browser skills get core --full` — the usage guide ships version-matched with the CLI; read it instead of guessing commands from `--help`. `agent-browser skills list` shows specialized ones (`dogfood` for exploratory testing, etc.).

```bash
agent-browser open http://localhost:3000 --enable react-devtools
agent-browser snapshot                     # accessibility tree with @refs (best for agents)
agent-browser read                         # agent-readable page text
agent-browser console / errors             # client-side logs and page errors
agent-browser click <sel|@ref>             # interact
agent-browser react tree|inspect <id>|suspense   # component tree (needs the flag above)
agent-browser a11y                         # axe-core audit
agent-browser screenshot out.png           # visual check
agent-browser close --all                  # tear down sessions
```

These bare commands suit quick one-off checks. For the edit/verify loop, follow the [`next-dev-loop` skill](.claude/skills/next-dev-loop/SKILL.md): it derives a worktree-scoped session id and passes `--session "$SESSION" --restore` on every command, so state is saved and parallel checkouts don't collide.

Verify UI changes against the running dev server rather than reasoning about JSX alone. Since **all interactive state lives in URL params** (see below), any view opens directly instead of being clicked into:

```bash
agent-browser open "http://localhost:3000/?q=unicef&expand=false&entity=unicef"
```

## URL State & Navigation Pattern

All interactive state lives in URL params — no global state store:

- `?q=unicef` — search query
- `?expand=false` — all sections collapsed (omitted when expanded, the default: the expanded view follows the published Chart; older `?expand=true` links still load)
- `?entity=unicef` — open entity modal (lowercase slug); placeholder cards have their own slug too (e.g. `?entity=sanctions-committees`)
- `?show=staff` / `?show=ceb` — the selected view (only in the `extended` profile; the public site loads All for any `?show=`) (`src/lib/filters.ts`; absent = All). Older `?staff=1` / `?ceb=1` URLs still load and are rewritten to `?show=` (`ceb` wins when both are set). The view travels with `?entity=` and combines with `?q=` and collapsed/expanded sections

**View control** (`extended` profile only) — [`Filters.tsx`](src/components/Filters.tsx): one segmented control in the controls row, "All · With staff · CEB members", built on Radix `RadioGroup` (`@radix-ui/react-radio-group`): radio semantics, arrow keys move and select, group named "Show", each view segment carries an `aria-describedby` with its precise basis. Hovering or focusing an unselected segment dims chips outside it to 50% (`FilterPreviewContext`, `useDimmed`). Selecting it removes them before grouping (list cards follow the bodies they stand for) in `EntityGrid`, so they leave the DOM; empty sub-headings go, and an organ with nothing left shows its title and box heading only. While a view is selected, one status line (`role="status"`, count computed) stands under the controls, plus the view's plain note if any (`filterNotes`: under CEB members, that the United Nations is a member as a whole). Under CEB members the sidebar shows the membership line (`cebLine`, heading "CEB membership"); under With staff the sidebar shows nothing of the staff data. **Group chips:** a chip that `affiliatedEntities` joins others to (WORLD BANK GROUP ← IBRD, IDA, IFC) is shown in a view whenever any joined chip is, even if it does not match itself (a display rule; the staff data keeps its state); under CEB members its sidebar would then show `shownThroughCebLine` ("Shown because … is a member."). A unit test pins that every CEB member is also in the staff view

`EntityModalHandler` reads `?entity=` via `useSearchParams`, resolves aliases, and renders `EntityModal`. `EntityModal` uses the package `DetailDrawer` with `layout="responsive"`: from 1024 px a side panel below the header (no overlay; `<html data-detail-panel="side">` makes `body` and the controls row pad by `--detail-panel-width`, see `globals.css`), below that a modal drawer. The open entity's chip is marked (`aria-current`, `entityChip.selected`) through `useOpenEntitySlug()`. `EntityGrid` manages search and expand state and syncs to URL using the **native history API** (not `router.push`) to avoid Next.js re-renders:

```ts
window.history.replaceState(null, "", buildFilterUrl(searchQuery, entityParam, allExpanded));
```

## Configuration Patterns in `constants.ts`

When changing entity display behavior, always use `constants.ts` — never hardcode in components:

- `featureFlags.pdfEntitiesOnly` — show only the data ids in `src/data/pdf-entities.json` (filter applied in `entities.ts`; search, slugs, aliases and downloads follow it). Every kept entry is shown at every width
- `principalOrgan: true` in `principalOrganConfigs` marks the six principal organs (order 1–6: GA, SC, ECOSOC, Secretariat, ICJ, Trusteeship Council; then Specialized Agencies, Related Organizations). `EntityGrid` renders two labelled groups (`organGroups`): "Principal organs", then "Specialized agencies and related organizations". Each organ is its own coloured tile (its name opens the organ's sidebar; the tile is marked while it is open) with its box of subsidiary bodies (titled by `sectionHeading`) below it, at every width; an organ with nothing under it is the tile alone; other sections are their box alone. Under a view (or its preview) an organ tile follows the state of the sidebar it opens (`getOrganDetailsId`), and is dimmed (50%) when that does not match: the ICJ tile follows the ICJ entry (`detailsEntity`); the Secretariat's page carries a state of its own (CEB: the member "UN" is the UN Secretariat per the CEB code lists, mapped in `generate-ceb-members.js`, sidebar line `cebSecretariatLine`; staff: composed in `generate-staff-marks.js` from A/80/508 para. 32 and the A/81/408 "United Nations" row); GA, SC, ECOSOC and the Trusteeship Council have none, so they are always dimmed under a view
- `homeHeading` — the home page's title and intro (at most two lines on a desktop); the controls row below it is sticky under the header
- `chipDisplayNames` — display-label overrides for chips whose visible text differs from the internal `entity` id
- `governingBodies` — governing body id → governed entity ids. Governing bodies are never entries: they show as a "Governing body" section in the governed entity's sidebar, are found by search through it, and their old slugs resolve to it
- `headingListPages` — headings whose link goes to a page listing bodies ("SUBSIDIARY ORGANS", "COMMISSIONS AND OTHER SUBSIDIARY ORGANS", "DEPARTMENTS AND OFFICES", the "Specialized Agencies" title, and ECOSOC's category heading "Other Bodies" — the PDF's note 8; the old `?entity=other` card slug resolves to it): they render as a heading button (`HeadingDetailsButton`, no icon) that opens the same sidebar as a "list" card (own slug, not an entry, not in search). The principal organs are `kind: "body"`, `heading: "organ"` pages there (GA, SC, ECOSOC, Secretariat, Trusteeship Council: the organ, "one of the six principal organs", its website); the ICJ tile opens the ICJ data entry (`detailsEntity`). `getOrganDetailsSlug` resolves either. "Related Organizations" has a page of its own too (no UN page lists them, so no outbound link); organ and group pages carry a `fact` line for "On the chart". Every sidebar lists the Chart's numbered notes that bear on it under "Notes on the Chart" (`getChartFootnotes` in `utils.ts`: the entry's own marks, and those of its organ section and category heading; for a box heading page, its category's marks). In an organ's collapsed preview the category headings are not shown, so each chip carries its heading's marks too (`getHiddenHeadingFootnotes`: "Funds and Programmes¹" puts 1 on UNDP); a heading's note 1 (CEB member) reaches only entries in `ceb-members.json` (not UNCDF, UNV, IBRD, IDA, IFC); the Chart's note 7 (the Secretariat offices the chart now lists) is not used. No heading links out, and the "Principal organ" badge in a sidebar opens the organ's sidebar too
- `externalListDisclaimer(organ)` — wording shown under the outbound link(s) of every "list" placeholder's sidebar (wording from review feedback, Dec 2026), naming the list's principal organ, or "the United Nations system" outside them
- Bodies the chart joins to two organs (PBC, HLPF) are shown **once**, as on the published Chart (review feedback, Dec 2026): each in a small box of its own between its organs, just before the later one in chart order (PBC between the General Assembly and the Security Council, HLPF between the Security Council and ECOSOC; `getJointBodyOrgans` in `utils.ts`, `JointBodyBox.tsx`, placed by `EntityGrid`), box and chip in the two organs' colours. While the chip is hovered or focused, curved lines join it to both organs' tiles and mark them (`JointHighlight.tsx`, styles `jointBox`, `jointConnector`, `entityChip.jointTarget`), as the Chart's connecting lines do. The sidebar still lists both placements
- `showControl`, `filterConfigs`, `filterStatus`, `filterNotes`, `shownThroughCebLine` — the view control's labels (the staff segment reads "With staff"; only CEB members has a sidebar heading), descriptions, status lines, notes and the group-chip line; `methodologyNote` — the footer's second paragraph (wording from review feedback, Dec 2026, with the PDF's URL as a link; the original disclaimer above it stays verbatim), followed by `methodologyLink` to `/about/#methodology`
- `unprintedCategoryHeadings`, `unprintedSubcategoryHeadings` — data headings the PDF does not print: their items render in an unheaded row (sub-categories merge into the category's row); `addedGroupHeadings` — our added groupings (Main Committees, peacekeeping operations), rendered as small headings
- `categoryDisplayNames` — heading overrides (`"Organ|Category"`), e.g. the PKO category reads as the printed class item "Peacekeeping operations and special political missions", ECOSOC's "Other Bodies and Committees" as the printed "Other Bodies"
- `affiliatedEntities` — child entities that sort after (and render as a lighter shade of) a parent entity, with an optional `subtitle` shown in the hover tooltip (IBRD/IDA/IFC: "World Bank Group"; UNCDF/UNV after UNDP have none, as on the PDF)
- `hideCategoryForOrgan` — hide category/subcategory for dual-organ entities in specific sections (key format: `"ENTITY|Principal Organ"`)
- `principalOrganConfigs` — colors, labels, and links for each UN principal organ section
- `featureFlags` — staged UI behind a single switch; currently `contribute: false`, which gates the `/contribute` page, its header link, and the modal's contribute affordance
- `placeholderEntities` — **display-only cards** not in Airtable/DB for PDF items the data lacks, merged into the entity list at runtime in `entities.ts`: `kind: "list"` (a class of bodies on an external index page, e.g. "Sanctions Committees") or `kind: "body"` (IRMCT; IBRD, IDA and IFC, which `affiliatedEntities` joins after WORLD BANK GROUP as the PDF prints them). No card opens an external page directly: each opens the sidebar (own slug), which shows where it stands on the chart, its labelled outbound link(s) with the host visible, and — for lists — `externalListDisclaimer`.

## Styling Conventions

Design language: **clean, modern, minimal**. When adding or editing UI, follow these principles:

- **Font**: Always use Roboto (loaded via `next/font/google`). Never introduce other typefaces.
- **Alignment**: Default to left-aligned text; center-align only for standalone UI elements (e.g., empty states, icons). Maintain consistent, equal spacing between elements.
- **Visual hierarchy**: Use font weight, size, uppercase, and color to create clear hierarchy. Respect margins — don't crowd elements.
- **Tokens and type come from `@un-eosg/ui`** (`theme.css`, `typography`): UN Blue and its ramp (`un-blue-text` for text on white), the neutrals (`globals.css` maps the shadcn semantic colours — `border`, `muted`, `secondary`, `accent`, `popover` — onto them), Roboto, and the type tiers. Use those before raw sizes and greys.
- **Color**: UN Blue (`#009edb`, `--color-un-blue`) is the primary brand color. Principal organ sections each have a dedicated pastel + dark pair: the `un-system-*` names in [`src/app/globals.css`](src/app/globals.css) (`@theme static`, also read at runtime) are mapped onto the package's System Chart palette (`syschart-*`, same values) and mirrored in `principalOrganConfigs` in `constants.ts` — always use these tokens, never hardcode hex values in components. (The package reserves accents for charts; the organ colours are the Chart's own, so they stay.) Example pairs:
  - Yellow: `--color-un-system-yellow` / `--color-un-system-yellow-dark`
  - Blue: `--color-un-system-blue` / `--color-un-system-blue-dark`
- **Tailwind v4**: Use Tailwind utility classes. Custom theme tokens (e.g., `bg-un-blue`, `text-un-system-yellow`) are registered in `globals.css` under `@theme` and are available as Tailwind classes.
- **Focus-visible rings follow `@un-eosg/ui`** (its AGENTS.md, rule 9): keyboard focus only — `globals.css` removes the outline on `:focus:not(:focus-visible)` (mouse clicks) and gives every other `:focus-visible` element the package's outline (2px UN Blue, 2px offset). Chips, list-heading buttons, organ heading rows and footnote marks use `focusRing` from `styles.ts`, the package Chip/Button ring (`--spacing-focus-ring`, UN Blue at 50%). Never remove focus indicators.
- **Motion**: layout changes animate with Motion's `layout` / `layoutId` / `AnimatePresence` (see `src/lib/motion.ts`), never by hand-rolled FLIP code or the View Transitions API; keep them calm (~320 ms) and respect reduced motion. Don't put CSS transitions or keyframes on a property Motion animates on the same element (transform, and a chip's opacity). Playwright runs with `reducedMotion: "reduce"` (layouts apply at once); `e2e/site.spec.ts` covers the animated path.

## Component Conventions

- **All interactive components are `"use client"`** — the project doesn't use React Server Components for UI
- **`components/ui/`** — shadcn/ui primitives; use `npx shadcn@latest diff` to check for upstream updates
- Entity cards use `entity.entity` (acronym) as the React `key`, not an ID field
- `parseUnPrincipalOrgan()` in `entities.ts` normalizes Airtable's inconsistent array/string/JSON-string formats on load — always expect `string[] | null` downstream
- **Import alias**: `@/` resolves to `src/` — e.g., `import { Entity } from "@/types/entity"`, `import { cn } from "@/lib/utils"`
- **`src/lib/utils.ts`**: shared helpers — `cn()` (clsx + twMerge), `createEntitySlug()`, `getCssColorVar()`, `normalizePrincipalOrgan()` — prefer these over ad-hoc implementations

## Python Data Pipeline

Scripts run in numbered order via `./update_data.sh`:

| Script                        | Input                           | Output                                                               |
| ----------------------------- | ------------------------------- | -------------------------------------------------------------------- |
| `01-fetch_from_airtable.py`   | Airtable API                    | `data/input/input_entities.csv`                                      |
| `02-process_entities_data.py` | `data/input/input_entities.csv` | `public/un-entities.{json,csv,xlsx}`, `public/un-entities-meta.json` |
| `03-download_headshots.py`    | entity data                     | `public/images/headshots/`                                           |

Not part of `update_data.sh`:

- `python/validate_data.py` — data sanity checks
- `python/verification/verify_links.py [--screenshots]` — writes `public/entity_link_verification_results.json`, which the dev-only page [`/dev/entity_link`](src/app/dev/entity_link/page.tsx) renders as a sortable table
- `python/data_collection/`, `python/organs/` — one-off enrichment helpers, not in the nightly path

`un-entities-meta.json` carries `last_updated`; the date only advances when the JSON content actually changed ([02-process_entities_data.py](python/02-process_entities_data.py) lines 162–177), so an unchanged Airtable pull leaves the displayed date alone.

## Automation & CI (`.github/workflows/`)

| Workflow                            | Trigger                                                  | Effect                                                                                 |
| ----------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `fetch_data_from_airtable.yml`      | Nightly 05:00 UTC (midnight NY) + manual                 | `uv sync --frozen`, runs scripts 01 + 02, **commits regenerated data files to `main`** |
| `deploy_nextjs_to_github_pages.yml` | Push to `main`, completion of the fetch workflow, manual | Builds the static export and deploys to GitHub Pages                                   |
| `verify_entity_links.yml`           | Mondays 10:00 UTC + manual                               | Runs `verify_links.py` and commits the results JSON                                    |

Airtable credentials live in GitHub repository secrets (`AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE_ID`).

Because a bot commits `public/un-entities.json` to `main` every night, hand-edits to that file are silently overwritten and can conflict with bot commits — always regenerate through the Python scripts.

## PostgreSQL Database — Separate Branch

PostgreSQL ingestion lives on the **`database` branch**. The `main` branch does not interact with Azure PostgreSQL. For DB-related work, switch to the `database` branch.

## Build & Deploy

Production site is a **static export** (`out/`) deployed to **GitHub Pages**. `pnpm build` runs `next build` then `node scripts/encrypt-site.js` — the encrypt step is **pre-release only** (password-protects the staging build) and will be removed before public launch.

@AGENTS.md
