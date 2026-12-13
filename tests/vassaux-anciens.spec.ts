import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Survole le centre de la carte (cadrée par `c=`) jusqu'à voir le nom attendu. */
async function hoverCenter(page: Page, query: string, name: string) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/musulman?${query}`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const tooltip = page.getByTestId("map-tooltip");
  await expect(async () => {
    await page.mouse.move(x, y + 1);
    await page.mouse.move(x, y);
    await expect(tooltip).toContainText(name, { timeout: 500 });
  }).toPass({ timeout: 10_000 });
  return tooltip;
}

test.describe("États dépendants, lot 4 (vassalités anciennes)", () => {
  test("Crimée : vassal des Ottomans en 1600", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=1600&calques=&z=6&c=34.1,45", "Crimée");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(vassal des Ottomans)");
  });

  test("Aghlabides : suzeraineté nominale des Abbassides en 850", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=850&calques=&z=6&c=10.1,35.7", "Aghlabides");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText(
      "(suzeraineté nominale des Abbassides)",
    );
  });

  test("Awadh : suzeraineté nominale des Moghols en 1780", async ({ page }) => {
    const tooltip = await hoverCenter(page, "annee=1780&calques=&z=6&c=80.9,26.8", "Awadh");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText(
      "(suzeraineté nominale des Moghols)",
    );
  });
});
