import { expect, test } from "@playwright/test";

/** Gabarit commun : même en-tête, un seul titre, mêmes largeurs et marges sur toutes les pages, sauf le portail. */
const PAGES = [
  { path: "/fr/sources", width: "text" },
  { path: "/fr/design", width: "wide" },
  { path: "/fr/musulman/dynasties", width: "text", crumbs: true },
  { path: "/fr/musulman/figures", width: "text", crumbs: true },
  { path: "/fr/musulman/battles", width: "text", crumbs: true },
  { path: "/fr/musulman/places", width: "text", crumbs: true },
  { path: "/fr/musulman/dynasties/almoravides", width: "wide", crumbs: true },
  { path: "/fr/musulman/figures/ibn-khaldoun", width: "wide", crumbs: true },
  { path: "/fr/musulman/battles/bataille-de-sagrajas", width: "wide", crumbs: true },
  { path: "/fr/musulman/places/marrakech", width: "wide", crumbs: true },
] as const;

const MAX = { text: "1024px", wide: "1280px" };

test.describe("Gabarit commun des pages", () => {
  test.use({ viewport: { width: 1600, height: 900 } });

  for (const page of PAGES) {
    test(`${page.path} : en-tête, un titre, largeur ${page.width}`, async ({ page: p }) => {
      await p.goto(page.path);
      await expect(p.getByTestId("header-title")).toBeVisible();
      await expect(p.locator("h1")).toHaveCount(1);
      const main = p.locator("main");
      await expect(main).toHaveCSS("max-width", MAX[page.width]);
      await expect(main).toHaveCSS("padding-left", "24px");
      if ("crumbs" in page)
        await expect(p.locator("main nav[aria-label]").first()).toContainText("Atlas");
      await expect(p.getByTestId("app-version")).toBeVisible();
    });
  }

  test("/design : catalogue vivant des composants, sommaire et ancres", async ({ page }) => {
    await page.goto("/fr/design");
    expect(await page.getByTestId("design-specimen").count()).toBeGreaterThanOrEqual(9);
    for (const id of [
      "identity",
      "header",
      "layout",
      "titles",
      "cards",
      "images",
      "atlasCard",
      "portalMap",
      "themes",
      "typography",
    ])
      await expect(page.locator(`section#${id}`)).toBeVisible();
    await page.getByRole("link", { name: "Cartes et étiquettes" }).click();
    await expect(page).toHaveURL(/#cards$/);
  });
});
