import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 20_000;

/** Ouvre l'atlas du monde juif centré sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/juif?annee=${year}&z=7&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Atlas du monde juif", () => {
  test("royaumes d'Israël et de Juda vers 800 av. J.-C.", async ({ page }) => {
    let tooltip = await hoverAt(page, -800, 35.2, 31.6);
    await expect(tooltip).toContainText("Juda", { timeout: 10_000 });
    tooltip = await hoverAt(page, -800, 35.3, 32.4);
    await expect(tooltip).toContainText("Israël", { timeout: 10_000 });
  });

  test("Himyar juif entre 380 et 525 seulement", async ({ page }) => {
    let tooltip = await hoverAt(page, 450, 44.2, 15.35);
    await expect(tooltip).toContainText("Himyar", { timeout: 10_000 });
    tooltip = await hoverAt(page, 550, 44.2, 15.35);
    await expect(tooltip.filter({ hasText: "Himyar" })).toHaveCount(0);
  });

  test("synagogues de la diaspora dans les calques", async ({ request }) => {
    const layers = await (await request.get("/atlas/juif/layers.fr.json")).text();
    expect(layers).toContain("synagogue-de-worms");
    expect(layers).toContain("synagogue-touro");
  });
});
