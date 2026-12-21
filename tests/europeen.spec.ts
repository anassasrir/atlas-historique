import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Ouvre l'atlas européen centré sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/europeen?annee=${year}&z=6&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Atlas européen (étape 1)", () => {
  test("Anatolie en 1000 : Empire byzantin", async ({ page }) => {
    const tooltip = await hoverAt(page, 1000, 32.5, 39.5);
    await expect(tooltip).toContainText("Empire byzantin", { timeout: 10_000 });
  });

  test("Île-de-France en 1200 : royaume de France", async ({ page }) => {
    const tooltip = await hoverAt(page, 1200, 2.35, 48.6);
    await expect(tooltip).toContainText(/royaume de France/i, { timeout: 10_000 });
  });

  test("Anatolie centrale en 1150 : sultanat de Roum, dynastie partagée", async ({ page }) => {
    const tooltip = await hoverAt(page, 1150, 32.5, 37.9);
    await expect(tooltip).toContainText(/Roum/, { timeout: 10_000 });
  });

  test("la frise affiche les ères européennes", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/europeen?annee=1000");
    await expect(page.getByText("Moyen Âge central").first()).toBeVisible({ timeout: MAP_READY });
  });
});

test.describe("Personnages et souverains européens", () => {
  test("Charlemagne a sa page et le royaume de France ses rois", async ({ page }) => {
    await page.goto("/fr/europeen/figures/charlemagne");
    await expect(page.getByTestId("figure-page-title")).toContainText("Charlemagne");
    // Repère mondial lui-même : jamais « contemporain de Charlemagne ».
    await expect(page.getByTestId("figure-page-contemporary")).not.toContainText("Charlemagne");
    await page.goto("/fr/europeen/dynasties/royaume-de-france");
    await expect(page.getByTestId("dynasty-rulers")).toContainText("Louis XIV");
  });
});
