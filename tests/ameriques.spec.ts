import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Ouvre l'atlas des Amériques centré sur un point, calques masqués, et survole ce centre. */
async function hoverAt(page: Page, year: number, lng: number, lat: number) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/ameriques?annee=${year}&z=6&c=${lng},${lat}&calques=`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return page.getByTestId("map-tooltip");
}

test.describe("Atlas des Amériques (étape 1)", () => {
  test("Tikal en 600 : cités-États mayas", async ({ page }) => {
    const tooltip = await hoverAt(page, 600, -89.6, 17.2);
    await expect(tooltip).toContainText("Cités-États mayas", { timeout: 10_000 });
  });

  test("vallée de Mexico en 1500 : Empire aztèque", async ({ page }) => {
    const tooltip = await hoverAt(page, 1500, -99.1, 19.4);
    await expect(tooltip).toContainText(/aztèque/i, { timeout: 10_000 });
  });

  test("Cuzco en 1500 : Empire inca", async ({ page }) => {
    const tooltip = await hoverAt(page, 1500, -72, -13.5);
    await expect(tooltip).toContainText(/Empire inca/i, { timeout: 10_000 });
  });

  test("Manhattan en 1650 : Nouvelle-Néerlande", async ({ page }) => {
    const tooltip = await hoverAt(page, 1650, -74, 40.7);
    await expect(tooltip).toContainText("Nouvelle-Néerlande", { timeout: 10_000 });
  });

  test("lac Ontario en 1700 : Confédération iroquoise, dates sans hégire", async ({ page }) => {
    const tooltip = await hoverAt(page, 1700, -76, 43);
    await expect(tooltip).toContainText("Confédération iroquoise", { timeout: 10_000 });
    // Pas de date hégirienne (« 376 – 1206 H »).
    await expect(tooltip).not.toContainText(/\d H\b/);
  });

  test("la frise affiche les ères américaines, sans hégire", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/ameriques?annee=600");
    // Libellés courts dans la frise.
    await expect(page.getByText("Classique", { exact: true }).first()).toBeVisible({
      timeout: MAP_READY,
    });
    await expect(page.getByText("Postclassique", { exact: true }).first()).toBeVisible();
  });
});

test.describe("Personnages et souverains des Amériques", () => {
  test("Moctezuma II et Hernán Cortés ont leur page", async ({ page }) => {
    await page.goto("/fr/ameriques/figures/moctezuma-ii");
    await expect(page.getByTestId("figure-page-title")).toContainText("Moctezuma II");
    await expect(page.getByTestId("figure-page-dynasty")).toContainText(/aztèque/i);
    await expect(page.getByTestId("figure-page-bio")).toBeVisible();
    await page.goto("/fr/ameriques/figures/hernan-cortes");
    await expect(page.getByTestId("figure-page-title")).toContainText("Hernán Cortés");
    await expect(page.getByTestId("figure-page-dynasty")).toContainText(/espagnol/i);
  });

  test("l'Empire aztèque liste ses souverains", async ({ page }) => {
    await page.goto("/fr/ameriques/dynasties/empire-azteque");
    await expect(page.getByTestId("dynasty-rulers")).toContainText("Moctezuma II");
  });
});

test.describe("Civilisations précolombiennes absentes de Cliopatria (AV-A-2-001)", () => {
  for (const [place, year, lng, lat, name] of [
    ["lac Titicaca", 800, -68.9, -16.9, "Tiwanaku"],
    ["Ayacucho", 800, -74.2, -13.3, "Empire wari"],
    ["côte nord du Pérou", 500, -78.7, -8.0, "Culture moche"],
    ["Bogota", 1400, -74.0, 4.9, "Confédération muisca"],
    ["Cahokia", 1200, -89.8, 38.4, "Culture mississippienne"],
    ["Haïti", 1400, -72.2, 19.0, "Taïnos"],
    ["Araucanie", 1700, -72.3, -38.6, "Mapuches"],
  ] as const) {
    test(`${place} en ${year} : ${name}`, async ({ page }) => {
      const tooltip = await hoverAt(page, year, lng, lat);
      await expect(tooltip).toContainText(name, { timeout: 10_000 });
    });
  }

  test("la recherche et la fiche connaissent Tiwanaku", async ({ page }) => {
    await page.goto("/fr/ameriques/dynasties/tiwanaku");
    await expect(page.getByTestId("dynasty-title")).toHaveText("Tiwanaku");
    await expect(page.getByTestId("dynasty-period").first()).toContainText("500 – 1000");
  });
});

test.describe("Nations autochtones (AV-A-3-001)", () => {
  for (const [place, year, lng, lat, name] of [
    ["Llano Estacado", 1780, -101.5, 34.0, "Comanches"],
    ["Llano Estacado, revendiqué par le Mexique", 1835, -101.5, 34.0, "Comanches"],
    ["Black Hills", 1850, -103.5, 44.0, "Lakotas"],
    ["Appalaches", 1750, -84.0, 35.2, "Cherokees"],
    ["Patagonie", 1800, -69.5, -47.0, "Tehuelches"],
    ["Huronie", 1620, -79.9, 44.6, "Hurons-Wendats"],
  ] as const) {
    test(`${place} en ${year} : ${name}`, async ({ page }) => {
      const tooltip = await hoverAt(page, year, lng, lat);
      await expect(tooltip).toContainText(name, { timeout: 10_000 });
    });
  }

  test("les chefs sont sur la fiche de leur nation", async ({ page }) => {
    await page.goto("/fr/ameriques/dynasties/lakotas");
    await expect(page.getByTestId("dynasty-title")).toHaveText("Lakotas");
    await expect(page.getByText("Sitting Bull").first()).toBeVisible();
    // Pas de forme connue : le lien mène à la zone reconstituée.
    await expect(page.getByTestId("dynasty-locate")).toHaveAttribute(
      "href",
      /annee=1\d{3}&z=\d&c=-10/,
    );
  });
});
