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

  test("après la dernière année des données, la carte garde les territoires de 2024", async ({
    page,
  }) => {
    const tooltip = await hoverAt(page, new Date().getUTCFullYear(), 2.35, 47.5);
    await expect(tooltip).toContainText(/France|française/, { timeout: 10_000 });
    await expect(page.getByTestId("map-last-year")).toContainText("2024");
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
    await expect(page.getByTestId("figure-page-contemporary")).toHaveCount(0);
    await page.goto("/fr/europeen/dynasties/royaume-de-france");
    await expect(page.getByTestId("dynasty-rulers")).toContainText("Louis XIV");
  });
});

test.describe("Peuples et royaumes en territoires nommés (AV-E-3-001)", () => {
  for (const [place, year, lng, lat, name] of [
    ["Forêt des Drevlianes", 850, 28.5, 51.0, "Drevlianes"],
    ["Prusse", 1000, 20.9, 54.2, "Prussiens baltes"],
    ["Grande-Pologne", 800, 17.5, 52.4, "Polanes"],
    ["Estonie", 1000, 25.7, 58.7, "Estes"],
    ["Laponie", 1000, 25.0, 68.5, "Samis"],
    ["Saxe", 700, 9.5, 52.6, "Saxons continentaux"],
    ["Munster", 1000, -8.8, 52.3, "Royaume de Munster"],
    ["Adyguée", 1700, 39.3, 44.5, "Circassiens"],
  ] as const) {
    test(`${place} en ${year} : ${name}`, async ({ page }) => {
      const tooltip = await hoverAt(page, year, lng, lat);
      await expect(tooltip).toContainText(name, { timeout: 10_000 });
    });
  }

  test("Brian Boru est sur la fiche du royaume de Munster", async ({ page }) => {
    await page.goto("/fr/europeen/dynasties/munster");
    await expect(page.getByTestId("dynasty-title")).toHaveText("Royaume de Munster");
    await expect(page.getByText("Brian Boru").first()).toBeVisible();
  });
});
