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

test.describe("Vides du Sahara et du Najd nommés (AV-3-039)", () => {
  test("intérieur de l'Ifriqiya en 1100 : Banou Hilal", async ({ page }) => {
    const tooltip = await hoverAt(page, 1100, 8.6, 35.3);
    await expect(tooltip).toContainText("Banou Hilal", { timeout: 10_000 });
  });

  test("Agadez en 1600 : sultanat de l'Aïr", async ({ page }) => {
    const tooltip = await hoverAt(page, 1600, 7.99, 16.97);
    await expect(tooltip).toContainText(/Agadez/i, { timeout: 10_000 });
  });

  test("Najd en 950 : Ukhaydirides", async ({ page }) => {
    const tooltip = await hoverAt(page, 950, 47.3, 24.1);
    await expect(tooltip).toContainText("Ukhaydirides", { timeout: 10_000 });
  });
});
