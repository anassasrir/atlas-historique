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

test.describe("États musulmans dans l'atlas, plus en gris (AV-3-038)", () => {
  test("Qatif en 1290 : Usfurides, dans l'atlas", async ({ page }) => {
    const tooltip = await hoverAt(page, 1290, 50, 26.55);
    await expect(tooltip).toContainText(/usfuride/i, { timeout: 10_000 });
    await expect(tooltip).not.toContainText("Hors de l’atlas");
  });

  test("Qatif en 1450 : Jabrides", async ({ page }) => {
    const tooltip = await hoverAt(page, 1450, 50, 26.55);
    await expect(tooltip).toContainText("Jabrides", { timeout: 10_000 });
  });

  test("Bas-Volga en 1500 : Horde nogaï, dans l'atlas", async ({ page }) => {
    const tooltip = await hoverAt(page, 1500, 52, 49);
    await expect(tooltip).toContainText("Horde nogaï", { timeout: 10_000 });
    await expect(tooltip).not.toContainText("Hors de l’atlas");
  });
});
