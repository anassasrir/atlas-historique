import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Survole le centre de la carte (cadrée par `c=`) jusqu'à voir le nom attendu. */
async function hoverCenter(page: Page, query: string, name: string) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/musulman?${query}`);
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

test.describe("États dépendants, lot 3 (Asie centrale, Inde, océan Indien)", () => {
  test("Boukhara : protectorat russe en 1900", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=1900&calques=&z=6&c=64.4,39.8", "Boukhara");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(protectorat russe)");
  });

  test("Hyderabad : suzeraineté britannique en 1900", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=1900&calques=&z=6&c=78.5,17.4", "Hyderābād");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(suzeraineté britannique)");
  });

  test("Zanzibar : protectorat britannique en 1920", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=1920&calques=&z=8&c=39.3,-6.1", "Zanzibar");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(protectorat britannique)");
  });

  test("Afghanistan : protectorat britannique en 1900", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=1900&calques=&z=5&c=66,34", "Afghanistan");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(protectorat britannique)");
  });
});
