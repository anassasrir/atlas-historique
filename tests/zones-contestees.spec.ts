import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Ouvre la carte centrée sur un point et survole ce centre (jusqu'à voir l'infobulle si `wait`). */
async function hoverAt(
  page: Page,
  locale: string,
  year: number,
  lng: number,
  lat: number,
  wait = true,
  atlas = "musulman",
) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/${locale}/${atlas}?annee=${year}&z=7&c=${lng},${lat}`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const tooltip = page.getByTestId("map-tooltip");
  if (!wait) {
    await page.mouse.move(x, y + 1);
    await page.mouse.move(x, y);
    return tooltip;
  }
  await expect(async () => {
    await page.mouse.move(x, y + 1);
    await page.mouse.move(x, y);
    await expect(tooltip).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  return tooltip;
}

test.describe("Zones contestées contemporaines (décision 0005)", () => {
  test("nord de Chypre en 2000 : gris hachuré, nom de l'ONU et résolution 541", async ({
    page,
  }) => {
    const tooltip = await hoverAt(page, "fr", 2000, 33.6, 35.3);
    await expect(tooltip.getByTestId("map-contested")).toHaveText(
      "Zone non contrôlée par la République de Chypre",
    );
    await expect(tooltip.getByTestId("map-note")).toContainText("résolution 541");
  });

  test("nord de Chypre en 1970 : pas encore de zone contestée", async ({ page }) => {
    const tooltip = await hoverAt(page, "fr", 1970, 33.6, 35.3, false);
    await expect(tooltip.getByTestId("map-contested")).toHaveCount(0);
  });

  test("Cachemire administré par l'Inde en 2000", async ({ page }) => {
    const tooltip = await hoverAt(page, "fr", 2000, 74.8, 34.1);
    await expect(tooltip.getByTestId("map-contested")).toHaveText(
      "Jammu-et-Cachemire (administré par l’Inde)",
    );
  });

  test("Haut-Karabagh en 2022, plus en 2024 ; nom en arabe", async ({ page }) => {
    const tooltip = await hoverAt(page, "ar", 2022, 46.6, 40);
    await expect(tooltip.getByTestId("map-contested")).toContainText("قره باغ");
    const after = await hoverAt(page, "ar", 2024, 46.6, 40, false);
    await expect(after.getByTestId("map-contested")).toHaveCount(0);
  });

  for (const [zone, year, lng, lat, name, note] of [
    ["Crimée", 2020, 34.2, 45.3, "Crimée et Sébastopol (Ukraine)", "résolution 68/262"],
    ["Kosovo", 2005, 20.9, 42.6, "Kosovo (résolution 1244", "Cour internationale de Justice"],
    ["Transnistrie", 2000, 29.6, 46.85, "Transnistrie (République de Moldova)", "72/282"],
    ["Abkhazie", 2000, 41.2, 43.0, "Abkhazie (Géorgie)", "reconnue par la Russie"],
    ["Donetsk", 2020, 38.2, 47.9, "région de Donetsk (Ukraine)", "ES-11/4"],
  ] as const) {
    test(`atlas européen, ${zone} en ${year} (AV-E-3-002)`, async ({ page }) => {
      const tooltip = await hoverAt(page, "fr", year, lng, lat, true, "europeen");
      await expect(tooltip.getByTestId("map-contested")).toContainText(name);
      await expect(tooltip.getByTestId("map-note")).toContainText(note);
    });
  }

  test("Crimée en 2010 : pas encore de zone contestée", async ({ page }) => {
    const tooltip = await hoverAt(page, "fr", 2010, 34.2, 45.3, false, "europeen");
    await expect(tooltip.getByTestId("map-contested")).toHaveCount(0);
  });
});
