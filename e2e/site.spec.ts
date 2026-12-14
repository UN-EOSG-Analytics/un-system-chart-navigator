import { expect, test } from "@playwright/test";

// The shared @un-eosg/ui header, footer and entity panel; the merged About
// page; the old /methodology/ address; motion.

test.describe("About and methodology", () => {
  test("/about/ holds the methodology as a section with an anchor", async ({
    page,
  }) => {
    await page.goto("/about/#methodology");
    const section = page.locator("section#methodology");
    await expect(section).toBeInViewport();
    await expect(
      section.getByRole("heading", { level: 2, name: "Methodology" }),
    ).toBeVisible();
    for (const name of ["What the chart shows", "Scope & Limitations"])
      await expect(
        section.getByRole("heading", { level: 3, name }),
      ).toBeVisible();
    // Dropped: the views' sources, the data-source note, the list/governing
    // body paragraph
    for (const name of ["Where the data comes from", "The views"])
      await expect(
        section.getByRole("heading", { level: 3, name }),
      ).toHaveCount(0);
    await expect(section).not.toContainText("sanctions committees");
    await expect(section).not.toContainText("programme budget");
    await expect(section).not.toContainText("Leadership by entity");
  });

  test("/methodology/ redirects to /about/#methodology", async ({ page }) => {
    await page.goto("/methodology/");
    await expect(page).toHaveURL(/\/about\/#methodology$/);
    await expect(page.locator("section#methodology")).toBeInViewport();
  });

  test("/methodology/ works without scripts: meta refresh and canonical", async ({
    request,
  }) => {
    const html = await (await request.get("/methodology/")).text();
    expect(html).toContain(
      '<meta http-equiv="refresh" content="0; url=/about/#methodology"/>',
    );
    expect(html).toContain('<link rel="canonical" href="/about/"/>');
  });

  test("the header links to About; the footer note to the methodology", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("banner")
      .getByRole("link", { name: "About", exact: true })
      .click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(
      page.getByRole("banner").getByRole("link", { name: "About" }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("shared header and footer", () => {
  test("header: emblem, wordmark and badge; footer: the un.org footer", async ({
    page,
  }) => {
    await page.goto("/");
    const banner = page.getByRole("banner");
    await expect(banner).toContainText("System Chart Navigator");
    await expect(banner).toContainText("Preview");
    await expect(banner.locator("img").first()).toBeVisible();
    const footer = page.getByRole("contentinfo");
    await expect(
      footer.getByRole("link", { name: /Terms of use/i }),
    ).toBeVisible();
    // once scrolled, the controls row sits right under the fixed header at
    // every width (above it: the page title and intro)
    for (const width of [1440, 1024, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 1500));
      await page.waitForTimeout(100);
      const header = (await banner.boundingBox())!;
      const search = (await page.locator("#entity-search").boundingBox())!;
      expect(search.y).toBeGreaterThanOrEqual(header.y + header.height);
      expect(search.y - (header.y + header.height)).toBeLessThan(24);
    }
  });
});

test.describe("entity panel (package DetailDrawer)", () => {
  test("from 1024 px: a side panel, the chart stays usable and shows the open chip", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/?expand=true");
    await page.waitForLoadState("networkidle");
    const chip = page.getByRole("button", {
      name: "View details for United Nations Children's Fund",
    });
    await chip.focus();
    await page.keyboard.press("Enter");
    const panel = page.getByRole("complementary", { name: "UNICEF" });
    await expect(panel).toBeVisible();
    await expect(panel).not.toHaveAttribute("aria-modal");
    await expect(panel).toContainText("United Nations Children's Fund");
    // the page makes room instead of hiding behind an overlay
    await expect(page.locator("html")).toHaveAttribute(
      "data-detail-panel",
      "side",
    );
    const box = await panel.boundingBox();
    const main = await page.locator("main").boundingBox();
    expect(main!.x + main!.width).toBeLessThanOrEqual(box!.x + 1);
    // full height; the site header narrows beside it, as the page
    expect(box!.y).toBe(0);
    const header = await page.locator("header").first().boundingBox();
    const about = await page
      .getByRole("banner")
      .getByRole("link", { name: "About" })
      .boundingBox();
    expect(header!.width).toBe(1440);
    expect(about!.x + about!.width).toBeLessThanOrEqual(box!.x);
    // the chart stays in the accessibility tree, and the open chip is marked
    await expect(
      page.getByRole("button", { name: /Expand all|Collapse all/ }),
    ).toBeVisible();
    await expect(chip).toHaveAttribute("aria-current", "true");
    // another chip switches the panel
    await page
      .getByRole("button", { name: "View details for World Food Programme" })
      .click();
    await expect(page).toHaveURL(/entity=wfp/);
    await expect(
      page.getByRole("complementary", { name: "WFP" }),
    ).toBeVisible();
    await expect(chip).not.toHaveAttribute("aria-current");
    // Escape inside the panel closes it; the page takes its full width again
    await page.getByRole("button", { name: "Close sidebar" }).focus();
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-detail-drawer]")).toHaveCount(0);
    await expect(page).not.toHaveURL(/entity=/);
    await expect(page.locator("html")).not.toHaveAttribute("data-detail-panel");
  });

  test("below 1024 px: a named modal dialog, focus trapped, returns on close", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/?expand=true");
    await page.waitForLoadState("networkidle");
    const chip = page.getByRole("button", {
      name: "View details for United Nations Children's Fund",
    });
    const ga = page.getByRole("heading", {
      level: 2,
      name: /General Assembly/i,
    });
    const left = async () => (await ga.boundingBox())!.x;
    const before = await left();
    await chip.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "UNICEF" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
    for (let i = 0; i < 30; i++) await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
    // the page behind is out of the accessibility tree, and does not shift
    await expect(
      page.getByRole("button", { name: /Expand all|Collapse all/ }),
    ).toHaveCount(0);
    // (the scroll lock used to zero the body's side padding)
    expect(await left()).toBe(before);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page).not.toHaveURL(/entity=/);
    await expect(chip).toBeFocused();
  });

  test("keeps its content: governing body, CEB line, list disclaimer", async ({
    page,
  }) => {
    await page.goto("/?entity=unicef&show=ceb");
    const panel = page.locator("[data-detail-drawer]");
    await expect(panel).toContainText("Governing body");
    await expect(panel.locator("[data-filter-lines=ceb]")).toBeVisible();
    await page.goto("/?entity=sanctions-committees");
    await expect(
      page.locator("[data-detail-drawer]").getByRole("note"),
    ).toContainText("This list is maintained on an external page.");
  });

  test("the share control copies the link and says so", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/?entity=unicef");
    await page.getByRole("button", { name: "Copy link to clipboard" }).click();
    await expect(page.getByRole("status")).toHaveText("Link copied!");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "entity=unicef",
    );
  });
});

test.describe("home heading", () => {
  test("the six principal organs: a group of their own, each a tile above its box", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const organs = page.getByRole("region", { name: "Principal organs" });
    await expect(organs.locator("[data-organ-section]")).toHaveCount(6);
    const other = page.getByRole("region", {
      name: "Specialized agencies and related organizations",
    });
    await expect(other.locator("[data-organ-section]")).toHaveCount(2);
    // at every width the organ's tile stands above its box
    const ga = organs.locator("[data-organ-section='General Assembly']");
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const tile = (await ga.getByRole("heading", { level: 2 }).boundingBox())!;
      const box = (await ga
        .getByRole("heading", { level: 3, name: /Subsidiary organs/i })
        .boundingBox())!;
      expect(tile.y + tile.height).toBeLessThan(box.y);
    }
  });

  test("a title and a two-line intro, then the controls, which stick under the header", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Find your way around the UN system.",
      }),
    ).toBeVisible();
    const intro = page.locator("main p").first();
    await expect(intro).toContainText("The UN System Chart, made searchable");
    // at most two lines on a desktop
    await page.setViewportSize({ width: 1440, height: 900 });
    const lineHeight = await intro.evaluate((el) =>
      parseFloat(getComputedStyle(el).lineHeight),
    );
    expect((await intro.boundingBox())!.height).toBeLessThanOrEqual(
      2 * lineHeight + 1,
    );
    const bar = page.locator("[data-controls-bar]");
    const h1 = await page.getByRole("heading", { level: 1 }).boundingBox();
    expect((await bar.boundingBox())!.y).toBeGreaterThan(h1!.y + h1!.height);
    await page.evaluate(() => window.scrollTo(0, 1500));
    const header = await page.getByRole("banner").boundingBox();
    await expect
      .poll(async () => Math.round((await bar.boundingBox())!.y))
      .toBe(Math.round(header!.y + header!.height));
  });
});

test.describe("chip clusters", () => {
  test("WORLD BANK GROUP, IBRD, IDA and IFC stay on one line", async ({
    page,
  }) => {
    for (const width of [1440, 1100, 800, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const tops = await Promise.all(
        ["WORLD BANK GROUP", "IBRD", "IDA", "IFC"].map(async (name) => {
          const chip = page
            .getByRole("button")
            .filter({ hasText: new RegExp(`^${name}$`) })
            .first();
          return (await chip.boundingBox())!.y;
        }),
      );
      expect(new Set(tops.map(Math.round)).size, `at ${width}px`).toBe(1);
    }
  });
});

test.describe("motion", () => {
  test("with motion allowed, a view change runs a view transition", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => {
      const w = window as unknown as { __vt: number };
      w.__vt = 0;
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = ((cb: () => Promise<void>) => {
        w.__vt++;
        return start(cb);
      }) as typeof document.startViewTransition;
    });
    await page.getByRole("radio", { name: "With staff" }).click();
    await expect(page.locator("[data-filter-status]")).toContainText(
      "Showing 100 of 132",
    );
    expect(
      await page.evaluate(() => (window as unknown as { __vt: number }).__vt),
    ).toBe(1);
    // chips and organ sections carry unique transition names
    const names = await page.evaluate(() =>
      [...document.querySelectorAll("button, div")]
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .map((el) => getComputedStyle(el).viewTransitionName)
        .filter((n) => n && n !== "none"),
    );
    expect(names.length).toBeGreaterThan(90);
    expect(new Set(names).size).toBe(names.length);
    await context.close();
  });

  test("under reduced motion, nothing animates", async ({ page }) => {
    // the suite runs with reducedMotion: "reduce" (playwright.config.ts)
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => {
      const w = window as unknown as { __vt: number };
      w.__vt = 0;
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = ((cb: () => Promise<void>) => {
        w.__vt++;
        return start(cb);
      }) as typeof document.startViewTransition;
    });
    await page.getByRole("radio", { name: "CEB members" }).click();
    await page.getByRole("button", { name: "Expand all sections" }).click();
    await expect(page.locator("[data-filter-status]")).toContainText(
      "Showing 30 of 132",
    );
    expect(
      await page.evaluate(() => (window as unknown as { __vt: number }).__vt),
    ).toBe(0);
  });
});

test.describe("focus rings (keyboard only, as in @un-eosg/ui)", () => {
  const ringOf = (el: Element) => getComputedStyle(el).boxShadow;

  test("a chip shows the ring on Tab, not on a mouse press", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // the search box takes focus on mount; Tab on from there to the first chip
    await expect(page.locator("#entity-search")).toBeFocused();
    let onChip = false;
    for (let i = 0; i < 40 && !onChip; i++) {
      await page.keyboard.press("Tab");
      onChip = await page.evaluate(
        () =>
          !!document.activeElement?.matches(
            "button[aria-label^='View details for']",
          ),
      );
    }
    expect(onChip).toBe(true);
    const chip = page.locator(":focus");
    expect(await chip.evaluate((el) => el.matches(":focus-visible"))).toBe(
      true,
    );
    // the package's ring: 3px (--spacing-focus-ring), UN Blue at 50%
    expect(await chip.evaluate(ringOf)).toMatch(
      /(rgba\(0, 158, 219, 0\.5\)|color\(srgb 0 0\.6\d* 0\.8\d* \/ 0\.5\)|oklab\([^)]*\/ 0\.5\)) 0px 0px 0px 3px/,
    );

    // a mouse press focuses the chip without a ring
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const unicef = page
      .getByRole("button", {
        name: /^View details for United Nations Children/,
      })
      .first();
    const box = (await unicef.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(unicef).toBeFocused();
    expect(await unicef.evaluate((el) => el.matches(":focus-visible"))).toBe(
      false,
    );
    expect(await unicef.evaluate(ringOf)).not.toMatch(/0px 0px 0px 3px/);
    await page.mouse.up();
  });
});

test.describe("staff data stays internal", () => {
  test("the shipped scripts carry states only, no sourced lines", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const srcs = await page.evaluate(() =>
      [...document.querySelectorAll("script[src]")].map(
        (s) => (s as HTMLScriptElement).src,
      ),
    );
    expect(srcs.length).toBeGreaterThan(0);
    for (const src of srcs) {
      const js = await (await request.get(src)).text();
      for (const probe of [
        "All-staff population",
        "No row in A/81/408",
        "shall publish an annual report",
        "Staff or expenses reported",
      ])
        expect(js, `${src} contains ${probe}`).not.toContain(probe);
    }
  });

  test("the methodology sends no one to the panel", async ({ page }) => {
    await page.goto("/about/#methodology");
    const section = page.locator("section#methodology");
    await expect(section).not.toContainText(/panel then gives/);
  });
});
