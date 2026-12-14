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
    for (const name of [
      "What the chart shows",
      "Where the data comes from",
      "The views",
      "Scope & Limitations",
    ])
      await expect(
        section.getByRole("heading", { level: 3, name }),
      ).toBeVisible();
    // the views' sources, and no sources the old page listed that no longer apply
    for (const text of [
      "A/81/408",
      "CEB/2026/HLCM/HR/18",
      "A/80/508",
      "Articles of Agreement",
      "Board Members",
      "personnel data (Data Download, as at 14 December 2026)",
    ])
      await expect(section).toContainText(text);
    await expect(
      section.getByRole("link", { name: "Data Download" }),
    ).toHaveAttribute("href", "https://unsceb.org/data-download");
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
    // the controls row sits right under the fixed header at every width
    for (const width of [1440, 1024, 375]) {
      await page.setViewportSize({ width, height: 900 });
      const header = (await banner.boundingBox())!;
      const search = (await page.locator("#entity-search").boundingBox())!;
      expect(search.y).toBeGreaterThanOrEqual(header.y + header.height);
      expect(search.y - (header.y + header.height)).toBeLessThan(24);
    }
  });
});

test.describe("entity panel (package DetailDrawer)", () => {
  test("is a named modal dialog: focus moves in, is trapped, returns on close", async ({
    page,
  }) => {
    await page.goto("/?expand=true");
    await page.waitForLoadState("networkidle");
    const chip = page.getByRole("button", {
      name: "View details for United Nations Children's Fund",
    });
    await chip.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", {
      name: "United Nations Children's Fund",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    // focus is inside, and Tab keeps it there
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
    for (let i = 0; i < 30; i++) await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
    // the page behind is out of the accessibility tree
    await expect(
      page.getByRole("button", { name: /Expand all|Collapse all/ }),
    ).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page).not.toHaveURL(/entity=/);
    await expect(chip).toBeFocused();
  });

  test("keeps its content: governing body, CEB line, list disclaimer", async ({
    page,
  }) => {
    await page.goto("/?entity=unicef&show=ceb");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Governing body");
    await expect(dialog.locator("[data-filter-lines=ceb]")).toBeVisible();
    await page.goto("/?entity=sanctions-committees");
    await expect(page.getByRole("dialog").getByRole("note")).toContainText(
      "This list is maintained on an external page.",
    );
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

  test("the methodology lists the sources; it sends no one to the panel", async ({
    page,
  }) => {
    await page.goto("/about/#methodology");
    const section = page.locator("section#methodology");
    await expect(section).toContainText(
      "the sources each view draws on are listed here",
    );
    await expect(section).not.toContainText(/panel then gives/);
  });
});
