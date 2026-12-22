import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Ouvre l'atlas asiatique centré sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/asiatique?annee=${year}&z=6&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Atlas asiatique (étape 1)", () => {
  test("Chang'an en 700 : dynastie Tang", async ({ page }) => {
    const tooltip = await hoverAt(page, 700, 108.9, 34.3);
    await expect(tooltip).toContainText("Dynastie Tang", { timeout: 10_000 });
  });

  test("Khanbaliq en 1300 : dynastie Yuan, nom corrigé", async ({ page }) => {
    const tooltip = await hoverAt(page, 1300, 116.4, 39.9);
    await expect(tooltip).toContainText("Dynastie Yuan", { timeout: 10_000 });
    await expect(tooltip).not.toContainText("en Chine");
  });

  test("Delhi en 1700 : empire moghol", async ({ page }) => {
    const tooltip = await hoverAt(page, 1700, 77.2, 28.6);
    await expect(tooltip).toContainText("Empire moghol", { timeout: 10_000 });
  });

  test("Le Caire en 1300 : le sultanat mamelouk n'est pas dessiné hors d'Asie", async ({
    page,
  }) => {
    await hoverAt(page, 1300, 31.2, 30);
    await page.waitForTimeout(1000);
    await expect(
      page.getByTestId("map-tooltip").filter({ hasText: "Sultanat mamelouk" }),
    ).toHaveCount(0);
  });

  test("frise : 1000 av. J.-C., ère des Zhou", async ({ page }) => {
    await page.goto("/fr/asiatique?annee=-1000&calques=");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    await expect(page.getByTestId("year-line")).toContainText("Année 1000 av. J.-C.");
  });

  test("liste des dynasties : Shang au XVIe siècle av. J.-C.", async ({ page }) => {
    await page.goto("/fr/asiatique/dynasties");
    await expect(page.getByRole("heading", { name: "XVIe siècle av. J.-C." })).toBeVisible();
    await expect(page.getByRole("link", { name: /Dynastie Shang/ })).toBeVisible();
  });
});

test.describe("Atlas asiatique (étape 2) : États reconstitués", () => {
  test("Tholing en 1100 : royaume de Gugé", async ({ page }) => {
    const tooltip = await hoverAt(page, 1100, 79.8, 31.48);
    await expect(tooltip).toContainText("Royaume de Gugé", { timeout: 10_000 });
  });

  test("vallée de la Tula en 1100 : Kéraïts", async ({ page }) => {
    const tooltip = await hoverAt(page, 1100, 106.9, 47.9);
    await expect(tooltip).toContainText("Kéraïts", { timeout: 10_000 });
  });

  test("Angkor Vat parmi les monuments, route du thé et des chevaux dans les calques", async ({
    request,
  }) => {
    const layers = await (await request.get("/atlas/asiatique/layers.fr.json")).text();
    expect(layers).toContain("Angkor Vat");
    expect(layers).toContain("route-du-the-et-des-chevaux");
  });
});
