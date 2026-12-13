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

test.describe("Maghreb de 740 à 800 : aucun pouvoir ne disparaît (AV-3-037)", () => {
  test("Kairouan en 746 : Fihrides, plus Omeyyades", async ({ page }) => {
    const tooltip = await hoverAt(page, 746, 10.1, 35.4);
    await expect(tooltip).toContainText("Fihrides", { timeout: 10_000 });
  });

  test("Ifriqiya en 760 : imamat ibadite d'Abu al-Khattab, dans l'atlas", async ({ page }) => {
    const tooltip = await hoverAt(page, 760, 10.1, 35.4);
    await expect(tooltip).toContainText("Imamat ibadite d'Abu al-Khattab", { timeout: 10_000 });
    await expect(tooltip).not.toContainText("Hors de l’atlas");
  });

  test("Ifriqiya en 765 : califat abbasside", async ({ page }) => {
    const tooltip = await hoverAt(page, 765, 10.1, 35.4);
    await expect(tooltip).toContainText("Califat abbasside", { timeout: 10_000 });
  });

  test("Fès en 743 : plus omeyyade après la révolte berbère", async ({ page }) => {
    await hoverAt(page, 743, -5, 34);
    const legend = page.getByTestId("map-legend");
    await expect(legend.locator('[data-slug="omeyyades"]')).toBeVisible();
    // Pas d'infobulle (aucune forme sous le pointeur) ou une autre dynastie.
    await page.waitForTimeout(1_000);
    await expect(page.getByTestId("map-tooltip").filter({ hasText: /omeyyade/i })).toHaveCount(0);
  });
});
