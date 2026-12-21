import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Survole le centre de l'atlas européen (cadré par `c=`) jusqu'à voir le nom attendu. */
async function hoverCenter(page: Page, year: number, center: string, name: string) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/europeen?annee=${year}&calques=&z=6&c=${center}`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const tooltip = page.getByTestId("map-tooltip");
  await expect(async () => {
    await page.mouse.move(x, y + 1);
    await page.mouse.move(x, y);
    await expect(tooltip).toContainText(name, { timeout: 500 });
  }).toPass({ timeout: 10_000 });
  return tooltip;
}

test.describe("États dépendants d'Europe (AV-E-4)", () => {
  for (const [year, center, name, mention] of [
    [1650, "25.5,44.6", "Valachie", "vassal des Ottomans"],
    [1350, "37.6,55.7", "Moscou", "tributaire de la Horde d’or"],
    [1700, "11.8,48.6", "Bavière", "membre du Saint-Empire"],
    [1300, "3.7,51.0", "Flandre", "fief du royaume de France"],
    [1810, "20.8,52.2", "Varsovie", "État satellite de la France"],
    [1400, "24.5,55.0", "Lituanie", "union avec la Pologne"],
  ] as const) {
    test(`${name} en ${year} : ${mention}`, async ({ page }) => {
      const tooltip = await hoverCenter(page, year, center, name);
      await expect(tooltip.getByTestId("map-dependency")).toHaveText(`(${mention})`);
    });
  }

  test("Bavière en 1810 : plus membre du Saint-Empire", async ({ page }) => {
    const tooltip = await hoverCenter(page, 1810, "11.8,48.6", "Bavière");
    await expect(tooltip.getByTestId("map-dependency")).toHaveCount(0);
  });
});
