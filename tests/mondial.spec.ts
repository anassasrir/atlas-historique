import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 20_000;

/** Ouvre l'atlas mondial centré sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/mondial?annee=${year}&z=6&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Atlas mondial", () => {
  test("le portail mène à l'atlas mondial", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr");
    await page.getByTestId("portal-world").click();
    await expect(page).toHaveURL(/\/fr\/mondial/);
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
  });

  test("toutes les sphères en 1100 : Song, Fatimides, Capétiens", async ({ page }) => {
    let tooltip = await hoverAt(page, 1100, 114.3, 34.8);
    await expect(tooltip).toContainText("Song", { timeout: 10_000 });
    tooltip = await hoverAt(page, 1100, 31.2, 30);
    await expect(tooltip).toContainText("fatimide", { timeout: 10_000 });
    tooltip = await hoverAt(page, 1100, 2.35, 48.85);
    await expect(tooltip).toContainText("France", { timeout: 10_000 });
  });

  test("frise depuis 3000 av. J.-C., sans bandeau de période", async ({ page }) => {
    await page.goto("/fr/mondial?annee=-2500");
    await expect(page.getByTestId("year-line")).toContainText("2500 av. J.-C.");
    await expect(page.getByTestId("period-notice")).toHaveCount(0);
  });
});
