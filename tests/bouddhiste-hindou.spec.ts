import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 20_000;

/** Ouvre un atlas centré sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, atlas: string, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/${atlas}?annee=${year}&z=6&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Atlas du monde bouddhiste", () => {
  test("Pagan en 1100 et Goryeo", async ({ page }) => {
    let tooltip = await hoverAt(page, "bouddhiste", 1100, 94.9, 21.2);
    await expect(tooltip).toContainText("Pagan", { timeout: 10_000 });
    tooltip = await hoverAt(page, "bouddhiste", 1100, 126.55, 37.97);
    await expect(tooltip).toContainText("Goryeo", { timeout: 10_000 });
  });

  test("Empire du Tibet : dans l'atlas à partir de 779 seulement", async ({ page }) => {
    let tooltip = await hoverAt(page, "bouddhiste", 800, 91.1, 29.65);
    await expect(tooltip).toContainText("Tibet", { timeout: 10_000 });
    tooltip = await hoverAt(page, "bouddhiste", 700, 91.1, 29.65);
    await expect(tooltip.filter({ hasText: "Empire du Tibet" })).toHaveCount(0);
  });
});

test.describe("Atlas du monde hindou", () => {
  test("Chola en 1050, Vijayanagara en 1500, Angkor en 1150", async ({ page }) => {
    let tooltip = await hoverAt(page, "hindou", 1050, 79.13, 10.78);
    await expect(tooltip).toContainText("Chola", { timeout: 10_000 });
    tooltip = await hoverAt(page, "hindou", 1500, 76.46, 15.33);
    await expect(tooltip).toContainText("Vijayanagara", { timeout: 10_000 });
    tooltip = await hoverAt(page, "hindou", 1150, 103.87, 13.41);
    await expect(tooltip).toContainText("khmer", { timeout: 10_000 });
  });

  test("frise dès 1200 av. J.-C.", async ({ page }) => {
    await page.goto("/fr/hindou?annee=-1000");
    await expect(page.getByTestId("year-line")).toContainText("1000 av. J.-C.");
    await expect(page.getByTestId("period-notice")).toHaveCount(0);
  });
});
