import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Ouvre l'atlas africain centré sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/africain?annee=${year}&z=6&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Atlas africain (étape 1)", () => {
  test("Thèbes en 1500 av. J.-C. : Nouvel Empire, année avant notre ère", async ({ page }) => {
    const tooltip = await hoverAt(page, -1500, 32.6, 25.7);
    await expect(tooltip).toContainText("Nouvel Empire", { timeout: 10_000 });
    await expect(page.getByTestId("year-line")).toContainText(
      "Année 1500 av. J.-C. (XVe siècle av. J.-C.)",
    );
  });

  test("Méroé en 100 av. J.-C. : royaume de Koush", async ({ page }) => {
    const tooltip = await hoverAt(page, -100, 33.75, 16.9);
    await expect(tooltip).toContainText("Royaume de Koush", { timeout: 10_000 });
  });

  test("Niani en 1324 : Empire du Mali", async ({ page }) => {
    const tooltip = await hoverAt(page, 1324, -8.4, 11.4);
    await expect(tooltip).toContainText("Empire du Mali", { timeout: 10_000 });
  });

  test("Koumassi en 1800 : Empire ashanti", async ({ page }) => {
    const tooltip = await hoverAt(page, 1800, -1.6, 6.7);
    await expect(tooltip).toContainText("Empire ashanti", { timeout: 10_000 });
  });

  test("Damas en 720 : le califat omeyyade n'est pas dessiné hors d'Afrique", async ({ page }) => {
    await hoverAt(page, 720, 36.3, 33.5);
    // Aucune infobulle, ou celle d'un voisin : jamais le califat.
    await page.waitForTimeout(1000);
    await expect(
      page.getByTestId("map-tooltip").filter({ hasText: "Califat omeyyade" }),
    ).toHaveCount(0);
  });

  test("la frise saute l'an 0", async ({ page }) => {
    await page.goto("/fr/africain?annee=-1&calques=");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    await page.getByRole("slider").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/annee=1\b/);
    await expect(page.getByTestId("year-line")).toContainText("Année 1 ap. J.-C.");
  });

  test("liste des dynasties : siècles avant notre ère", async ({ page }) => {
    await page.goto("/fr/africain/dynasties");
    await expect(page.getByRole("heading", { name: "XXVIIIe siècle av. J.-C." })).toBeVisible();
    await expect(page.getByRole("link", { name: /Royaume de Koush/ })).toBeVisible();
  });
});

test.describe("Atlas africain (étape 2) : royaumes reconstitués", () => {
  test("Aksoum en 500 : une seule entrée de légende, même avec forme et zone", async ({ page }) => {
    const tooltip = await hoverAt(page, 500, 38.72, 14.13);
    await expect(tooltip).toContainText("Royaume d'Aksoum", { timeout: 10_000 });
    await expect(
      page.getByTestId("map-legend").getByText("Royaume d'Aksoum", { exact: true }),
    ).toHaveCount(1);
  });

  test("Grand Zimbabwe en 1300 : royaume du Zimbabwe", async ({ page }) => {
    const tooltip = await hoverAt(page, 1300, 30.93, -20.27);
    await expect(tooltip).toContainText("Royaume du Zimbabwe", { timeout: 10_000 });
  });

  test("Benin City en 1600 : royaume du Bénin", async ({ page }) => {
    const tooltip = await hoverAt(page, 1600, 5.62, 6.34);
    await expect(tooltip).toContainText("Royaume du Bénin", { timeout: 10_000 });
  });

  test("Lalibela dans l'index de recherche, route de la kola dans les calques", async ({
    request,
  }) => {
    const index = await (await request.get("/fr/africain/search.json")).text();
    expect(index).toContain("Lalibela");
    const layers = await (await request.get("/atlas/africain/layers.fr.json")).text();
    expect(layers).toContain("route-de-la-kola");
  });
});
