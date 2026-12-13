import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Ouvre la carte centrée sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/musulman?annee=${year}&z=6&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Intérieur de l'Arabie de 1258 à 1800 (AV-3-041)", () => {
  test("Najd central en 1500 : Banou Lam", async ({ page }) => {
    const tooltip = await hoverAt(page, 1500, 45.9, 25.4);
    await expect(tooltip).toContainText("Banou Lam", { timeout: 10_000 });
  });

  test("Hadramaout en 1745 : sultanat kathiri", async ({ page }) => {
    const tooltip = await hoverAt(page, 1745, 48.8, 15.95);
    await expect(tooltip).toContainText(/kathiri/i, { timeout: 10_000 });
  });

  test("Jabal Shammar en 1745 : Shammar", async ({ page }) => {
    const tooltip = await hoverAt(page, 1745, 41.7, 27.5);
    await expect(tooltip).toContainText("Shammar", { timeout: 10_000 });
  });
});
