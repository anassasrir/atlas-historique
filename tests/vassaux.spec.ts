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

test.describe("États dépendants, lot 2 (Proche-Orient et Golfe)", () => {
  test("Koweït : protectorat britannique en 1930, sans mention en 1965", async ({ page }) => {
    let tooltip = await hoverCenter(page, "annee=1930&calques=&z=7&c=47.6,29.3", "Koweït");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(protectorat britannique)");
    tooltip = await hoverCenter(page, "annee=1965&calques=&z=7&c=47.6,29.3", "Koweït");
    await expect(tooltip.getByTestId("map-dependency")).toHaveCount(0);
  });

  test("Irak : mandat britannique en 1925, forme de 1932", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=1925&calques=&z=5&c=44.4,33.3", "Irak");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(mandat britannique)");
  });

  test("Syrie : mandat français en 1935", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=1935&calques=&z=6&c=38.5,35", "syrienne");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(mandat français)");
  });

  test("Qatar : vassal des Ottomans en 1914, protectorat britannique en 1950", async ({ page }) => {
    let tooltip = await hoverCenter(page, "annee=1914&calques=&z=7&c=51.2,25.3", "Qatar");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(vassal des Ottomans)");
    tooltip = await hoverCenter(page, "annee=1950&calques=&z=7&c=51.2,25.3", "Qatar");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(protectorat britannique)");
  });
});
