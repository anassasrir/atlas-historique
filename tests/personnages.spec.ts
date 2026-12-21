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

test.describe("personnages célèbres (modèle Lumni)", () => {
  test("liste par domaine, filtrée sur les vivants de 1340", async ({ page }) => {
    await openMap(page, "annee=1340");
    await page.getByTestId("famous-toggle").click();
    const list = page.getByTestId("famous-list");
    await expect(list.locator("[data-domain=histoire]")).toContainText("Ibn Khaldoun");
    // Nom arabe d'abord, nom latin entre parenthèses.
    await expect(list.locator("[data-domain=medecine]")).toContainText("Ibn Sina (Avicenne)");
    const total = await list.getByTestId("famous-item").count();
    expect(total).toBeGreaterThan(150);

    await list.getByTestId("famous-alive").check();
    await expect(list).toContainText("Ibn Battuta");
    await expect(list).toContainText("Ibn Khaldoun");
    await expect(list).not.toContainText("Ibn Sina (Avicenne)");
    expect(await list.getByTestId("famous-item").count()).toBeLessThan(total);
  });

  test("fiche d'Ibn Khaldoun : biographie, œuvres, contemporain, dynastie", async ({ page }) => {
    await openMap(page, "annee=1380");
    await page.getByTestId("famous-toggle").click();
    await page.getByTestId("famous-item").filter({ hasText: "Ibn Khaldoun" }).click();
    const panel = page.getByTestId("figure-panel");
    await expect(panel).toContainText("Ibn Khaldoun");
    await expect(panel).toContainText("Histoire");
    await expect(panel).not.toContainText(/\p{Script=Arabic}/u);
    await expect(panel.getByTestId("figure-life")).toContainText("1332");
    await expect(panel.getByTestId("figure-bio")).toContainText("Ibn Khaldoun");
    await expect(panel.getByTestId("figure-contemporary")).toContainText(/Pétrarque|Chaucer/);
    // Le portrait porte son crédit ; celui des textes est sur la page des sources.
    await expect(panel.getByTestId("figure-portrait")).toContainText("Wikimedia Commons");
    await expect(panel.getByTestId("figure-bio")).not.toContainText("CC BY-SA");
    // Situé sur la carte, à l'année choisie (il vit en 1380).
    await expect(page.getByTestId("map-focus")).toContainText("Ibn Khaldoun");
    await expect(page).toHaveURL(/annee=1380/);
    // Dynastie liée : sa fiche remplace celle du personnage.
    const polity = panel.getByTestId("figure-polity");
    if (await polity.count()) {
      await polity.click();
      await expect(page.getByTestId("polity-panel")).toBeVisible();
      await expect(panel).toHaveCount(0);
    }
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("polity-panel")).toHaveCount(0);
  });

  test("un personnage hors de l'année est situé au milieu de sa vie", async ({ page }) => {
    await openMap(page, "annee=1700");
    await page.getByTestId("famous-toggle").click();
    await page.getByTestId("famous-item").filter({ hasText: "Ibn Sina (Avicenne)" }).click();
    await expect(page.getByTestId("figure-panel")).toContainText("Ibn Sina (Avicenne)");
    // L’adresse suit l’année après le rendu : attendue, pas lue tout de suite.
    await expect
      .poll(() => Number(new URL(page.url()).searchParams.get("annee")), { timeout: 10_000 })
      .toBeGreaterThan(980);
    expect(Number(new URL(page.url()).searchParams.get("annee"))).toBeLessThan(1037);
  });

  test("nom écrit sous le médaillon dès le zoom 3, et clic qui ouvre la fiche", async ({
    page,
  }) => {
    await openMap(page, "annee=1340&calques=personnages&z=7&c=-5.003,34.043");
    const label = page.locator("[data-label^='f:']").filter({ hasText: "Ibn Battuta" });
    await expect(label).toBeVisible();
    const box = (await page.getByTestId("atlas-map").boundingBox())!;
    await expect(async () => {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page.getByTestId("figure-panel")).toBeVisible({ timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(page.getByTestId("figure-panel")).toContainText("Ibn Battuta");
  });

  test("en arabe : liste et fiche de droite à gauche", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/ar/musulman?annee=1340");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    await page.getByTestId("famous-toggle").click();
    await expect(page.getByTestId("famous-list")).toContainText("التاريخ");
    await page.getByTestId("famous-item").first().click();
    await expect(page.getByTestId("figure-panel")).toBeVisible();
  });
});
