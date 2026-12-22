import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 20_000;

/** Ouvre l'atlas chrétien centré sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/chretien?annee=${year}&z=6&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Atlas du monde chrétien", () => {
  test("Arménie en 310 : premier royaume chrétien", async ({ page }) => {
    const tooltip = await hoverAt(page, 310, 44.5, 40.2);
    await expect(tooltip).toContainText("Arménie", { timeout: 10_000 });
  });

  test("Empire romain : dans l'atlas à partir de 380 seulement", async ({ page }) => {
    let tooltip = await hoverAt(page, 390, 12.5, 41.9);
    await expect(tooltip).toContainText("Empire romain", { timeout: 10_000 });
    tooltip = await hoverAt(page, 350, 12.5, 41.9);
    await expect(tooltip.filter({ hasText: "Empire romain" })).toHaveCount(0);
  });

  test("1100 : Empire byzantin (Thrace) et royaume de France", async ({ page }) => {
    let tooltip = await hoverAt(page, 1100, 27.5, 41.5);
    await expect(tooltip).toContainText("byzantin", { timeout: 10_000 });
    tooltip = await hoverAt(page, 1100, 2.35, 48.85);
    await expect(tooltip).toContainText("France", { timeout: 10_000 });
  });

  test("frise dès 301, année antérieure signalée", async ({ page }) => {
    await page.goto("/fr/chretien?annee=100");
    await expect(page.getByTestId("period-notice")).toContainText("301");
    await expect(page.getByTestId("year-line")).toContainText("301");
  });
});
