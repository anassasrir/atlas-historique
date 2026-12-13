import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

async function openMap(page: Page, query: string) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/musulman?${query}`);
  await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
    timeout: MAP_READY,
  });
}

/** Clique au centre de la carte jusqu'à ouvrir la fiche de la dynastie attendue. */
async function openPanelAtCenter(page: Page, slug: string) {
  const box = (await page.getByTestId("atlas-map").boundingBox())!;
  const panel = page.getByTestId("polity-panel");
  await expect(async () => {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(panel).toHaveAttribute("data-slug", slug, { timeout: 500 });
  }).toPass({ timeout: 10_000 });
  return panel;
}

test.describe("Maroc (vidéo signalée par l'utilisateur)", () => {
  test("Anoual (1921) dans la fiche de la république du Rif", async ({ page }) => {
    await openMap(page, "annee=1922&calques=&z=7&c=-3.62,35.07");
    const panel = await openPanelAtCenter(page, "republique-du-rif");
    await expect(panel.getByTestId("panel-battles")).toContainText("Anoual");
  });

  test("royaume du Maroc : Hassan II en 1980", async ({ page }) => {
    await openMap(page, "annee=1980&calques=&z=6&c=-6.5,32");
    const panel = await openPanelAtCenter(page, "maroc");
    await expect(panel.getByTestId("panel-ruler-now")).toContainText("Hassan II");
  });

  test("repères d'Iligh et de Dila : nom corrigé, pas le libellé Wikidata", async ({ page }) => {
    await openMap(page, "annee=1650&calques=&z=6&c=-7.5,31");
    await expect(page.locator("[data-label^='m:emirat-d-iligh']")).toContainText("Iligh");
    await expect(page.locator("[data-label^='m:emirat-d-iligh']")).toContainText("Émirat");
    await expect(page.locator("[data-label^='m:zaouia-de-dila']")).toContainText("Zaouïa de Dila");
  });
});
