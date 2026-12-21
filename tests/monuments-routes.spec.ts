import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Survole le centre de la carte, cadré par `c=`, avec un seul calque visible. */
async function hover(page: Page, atlas: string, query: string) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/${atlas}?${query}`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const tooltip = page.getByTestId("layer-tooltip");
  // Le calque peut se dessiner après la carte : survol répété.
  await expect(async () => {
    await page.mouse.move(x, y + 1);
    await page.mouse.move(x, y);
    await expect(tooltip).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  return tooltip;
}

test.describe("Monuments et routes d'Europe et des Amériques (AV-E-2)", () => {
  test("Notre-Dame de Paris en 1300", async ({ page }) => {
    const tip = await hover(page, "europeen", "annee=1300&z=8&c=2.35,48.853&calques=monuments");
    await expect(tip).toContainText("Notre-Dame de Paris");
    await expect(tip).toContainText("1163");
  });

  test("date approximative : temple I de Tikal, vers 732", async ({ page }) => {
    const tip = await hover(
      page,
      "ameriques",
      "annee=800&z=8&c=-89.6231,17.2221&calques=monuments",
    );
    await expect(tip).toContainText("vers 732");
  });

  test("route de la Hanse, près de Visby, en 1400", async ({ page }) => {
    const tip = await hover(page, "europeen", "annee=1400&z=7&c=18.3,57.64&calques=routes");
    await expect(tip).toContainText("Hanse");
    await expect(tip).toContainText("fourrures");
  });

  test("la Hanse n'est pas dans l'atlas musulman", async ({ request }) => {
    const layers = async (atlas: string) =>
      (await (await request.get(`/atlas/${atlas}/layers.fr.json`)).json()) as {
        routes: { id: string }[];
      };
    const ids = (await layers("musulman")).routes.map((r) => r.id);
    expect(ids).not.toContain("route-de-la-hanse");
    expect((await layers("europeen")).routes.map((r) => r.id)).toContain("route-de-la-hanse");
  });
});
