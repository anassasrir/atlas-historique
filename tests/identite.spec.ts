import { expect, test } from "@playwright/test";

const MAP_READY = 20_000;
const ARABIC = /\p{Script=Arabic}/u;

test.describe("Identité des atlas, portraits, langue et zoom", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("chaque atlas a son emblème et sa police de titres", async ({ page }) => {
    const fonts = new Set<string>();
    for (const [atlas, emblem] of [
      ["musulman", "muslim"],
      ["europeen", "european"],
      ["ameriques", "americas"],
    ]) {
      await page.goto(`/fr/${atlas}/dynasties`);
      const header = page.locator("header");
      await expect(header.getByTestId("atlas-emblem")).toHaveAttribute("data-emblem", emblem!);
      fonts.add(
        await page.getByTestId("header-title").evaluate((el) => getComputedStyle(el).fontFamily),
      );
    }
    expect(fonts.size).toBe(3);
  });

  test("le bouton « Accueil » mène au portail, le titre n'est plus un lien", async ({ page }) => {
    await page.goto("/fr/europeen/dynasties");
    await expect(page.locator("a", { has: page.getByTestId("header-title") })).toHaveCount(0);
    await page.getByTestId("home-button").click();
    await expect(page).toHaveURL(/\/fr$/);
  });

  test("galerie de portraits d'un empire, liée aux fiches", async ({ page }) => {
    await page.goto("/fr/ameriques/dynasties/empire-azteque");
    const strip = page.getByTestId("portrait-strip");
    await expect(strip.getByRole("listitem")).toHaveCount(8);
    await strip.getByRole("link", { name: /Moctezuma II/ }).click();
    await expect(page).toHaveURL(/\/fr\/ameriques\/figures\/moctezuma-ii$/);
  });

  for (const path of [
    "/fr/ameriques/figures/francisco-pizarro",
    "/fr/musulman/figures/saladin",
    "/fr/musulman/dynasties/almohades",
    "/en/musulman/dynasties/almoravides",
  ])
    test(`une seule langue à l'écran : ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("main")).not.toContainText(ARABIC);
      await expect(page.getByTestId("header-title")).not.toContainText(ARABIC);
    });

  test("Compagnons et proches du Prophète : aucune image (décision 0005)", async ({ page }) => {
    for (const id of ["fatima-zahra", "salman-le-perse", "al-hansa"]) {
      await page.goto(`/fr/musulman/figures/${id}`);
      await expect(page.getByTestId("entity-image-placeholder")).toBeVisible();
      await expect(page.getByTestId("entity-image")).toHaveCount(0);
    }
  });

  test("zoom arrière limité à la zone de l'atlas", async ({ page }) => {
    await page.goto("/fr/ameriques?annee=1500&z=3&c=-80,10");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    const box = (await map.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 600);
    await expect
      .poll(() => Number(new URL(page.url()).searchParams.get("z")), { timeout: 10_000 })
      .toBeLessThan(3);
    const zoom = Number(new URL(page.url()).searchParams.get("z"));
    const [lon] = new URL(page.url()).searchParams.get("c")!.split(",").map(Number);
    expect(zoom).toBeGreaterThan(1);
    expect(lon).toBeGreaterThan(-170);
    expect(lon).toBeLessThan(-28);
  });
});
