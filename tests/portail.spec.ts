import { expect, test, type Page } from "@playwright/test";

/** Point de la carte du portail, cadrée sur le monde (180° O – 180° E, 58° S – 80° N). */
async function at(page: Page, lon: number, lat: number) {
  const box = (await page.getByTestId("portal-canvas").boundingBox())!;
  return [
    box.x + ((lon + 180) / 360) * box.width,
    box.y + ((80 - lat) / 138) * box.height,
  ] as const;
}

test.describe("Portail : carte des atlas (ticket 88)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("vue « Par région » par défaut : quatre atlas régionaux ouverts, l'Océanie à venir", async ({
    page,
  }) => {
    await page.goto("/fr");
    await expect(page.getByTestId("portal-view-region")).toHaveAttribute("aria-pressed", "true");
    const regions = page.locator("[data-testid^=portal-region-]");
    await expect(regions).toHaveCount(5);
    await expect(page.getByTestId("portal-region-oceanien")).toHaveAttribute(
      "data-status",
      "coming_soon",
    );
    // Survol de l'Australie : l'encart annonce l'atlas, sans lien.
    await page.mouse.move(...(await at(page, 134, -25)));
    await expect(page.getByTestId("portal-panel")).toContainText("Bientôt disponible");
    for (const slug of ["europeen", "ameriques", "africain", "asiatique"])
      await expect(page.getByTestId(`portal-region-${slug}`)).toHaveAttribute(
        "href",
        `/fr/${slug}`,
      );
  });

  test("survol : l'encart présente l'atlas ; clic : l'atlas s'ouvre", async ({ page }) => {
    await page.goto("/fr");
    await page.mouse.move(...(await at(page, 2, 47)));
    const panel = page.getByTestId("portal-panel");
    await expect(panel).toContainText("Atlas européen");
    await expect(panel).toContainText("Explorer l’atlas");
    await page.mouse.click(...(await at(page, 2, 47)));
    await expect(page).toHaveURL(/\/fr\/europeen/);
  });

  test("le Moyen-Orient est en Asie, l'Égypte en Afrique, l'Anatolie en Europe", async ({
    page,
  }) => {
    await page.goto("/fr");
    for (const [lon, lat, name] of [
      [46.7, 24.7, "Atlas asiatique"],
      [44.4, 33.3, "Atlas asiatique"],
      [31.2, 28, "Atlas du monde africain"],
      [32.8, 39.9, "Atlas européen"],
    ] as const) {
      await page.mouse.move(5, 5);
      await expect(page.getByTestId("portal-panel")).toHaveCount(0);
      await page.mouse.move(...(await at(page, lon, lat)));
      await expect(page.getByTestId("portal-panel")).toContainText(name);
    }
  });

  test("vue « Par religion » : mondes musulman, chrétien, bouddhiste et hindou ouverts", async ({
    page,
  }) => {
    await page.goto("/fr");
    await page.getByTestId("portal-view-religion").click();
    const entries = page.locator("[data-testid^=portal-region-]");
    await expect(entries).toHaveCount(5);
    await expect(page.locator("[data-region][data-status=active]")).toHaveCount(5);
    await page.getByTestId("portal-region-musulman").click();
    await expect(page).toHaveURL(/\/fr\/musulman/);
    await page.goto("/fr");
    await page.getByTestId("portal-view-religion").click();
    await page.getByTestId("portal-region-chretien").click();
    await expect(page).toHaveURL(/\/fr\/chretien/);
  });

  test("vue « Par religion » : une aire par religion, d'après les religions officielles", async ({
    page,
  }) => {
    await page.goto("/fr");
    await page.getByTestId("portal-view-religion").click();
    for (const slug of ["musulman", "chretien", "bouddhiste", "hindou", "juif"])
      await expect(page.getByTestId(`portal-area-${slug}`)).toHaveCount(1);
  });

  test("le portail rouvre la dernière vue choisie", async ({ page }) => {
    await page.goto("/fr");
    await page.getByTestId("portal-view-religion").click();
    await page.getByTestId("portal-region-juif").click();
    await expect(page).toHaveURL(/\/fr\/juif/);
    // Le portail a aussi son bouton d'accueil : attendre que la page de l'atlas soit affichée.
    await expect(page.getByTestId("header-title")).toHaveText("Atlas du monde juif");
    await page.getByTestId("home-button").click();
    // Retour au portail : plus lent sur la CI, où la carte WebGL occupe le processeur.
    await expect(page).toHaveURL(/\/fr$/, { timeout: 20_000 });
    await expect(page.getByTestId("portal-view-religion")).toHaveAttribute("aria-pressed", "true", {
      timeout: 15_000,
    });
    await page.getByTestId("portal-view-region").click();
    await page.reload();
    await expect(page.getByTestId("portal-view-region")).toHaveAttribute("aria-pressed", "true");
  });

  test("en-tête : même hauteur sur toutes les pages et dans toutes les langues", async ({
    page,
  }) => {
    const heights = new Set<number>();
    for (const url of ["/fr", "/ar", "/en/musulman", "/ar/musulman", "/ar/musulman/dynasties"]) {
      await page.goto(url);
      heights.add(Math.round((await page.locator("header").first().boundingBox())!.height));
    }
    expect([...heights]).toHaveLength(1);
  });

  test("langue : un seul menu, qui garde la page", async ({ page }) => {
    await page.goto("/fr/musulman/dynasties");
    const menu = page.getByTestId("language-switcher");
    await expect(menu).toHaveCount(1);
    await menu.locator("summary").click();
    await page.getByRole("link", { name: "English", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/musulman\/dynasties/);
  });

  test("clavier : le focus ouvre l'encart, Échap le ferme", async ({ page }) => {
    await page.goto("/fr");
    const region = page.getByTestId("portal-region-asiatique");
    await region.focus();
    await expect(page.getByTestId("portal-panel")).toContainText("Explorer l’atlas");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("portal-panel")).toHaveCount(0);
    await expect(region).toBeFocused();
  });

  test("téléphone : l'atlas mondial, puis une ligne par atlas de la vue choisie", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto("/fr");
    await expect(page.getByTestId("portal-map")).toBeHidden();
    const banner = page.getByTestId("portal-world-banner");
    await expect(banner).toContainText("Atlas mondial");
    await expect(banner.getByTestId("portal-world")).toHaveText("Ouvrir la carte du monde →");
    const list = page.getByTestId("portal-list");
    await expect(list).toContainText("Ou un atlas en particulier");
    const rows = list.getByTestId("portal-rows").locator("[data-testid^=atlas-row-]");
    await expect(rows).toHaveCount(5);
    // Du plus ancien au plus récent, l'Océanie à venir en dernier.
    const order = () =>
      rows.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-testid")));
    expect(await order()).toEqual([
      "atlas-row-africain",
      "atlas-row-asiatique",
      "atlas-row-ameriques",
      "atlas-row-europeen",
      "atlas-row-oceanien",
    ]);
    await expect(list.getByTestId("atlas-row-oceanien")).toContainText("Bientôt disponible");
    await expect(list.getByTestId("atlas-row-oceanien")).not.toHaveAttribute("href");
    // La vue par religion, gardée d'une visite à l'autre comme sur la carte.
    await list.getByTestId("portal-list-view-religion").click();
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toHaveAttribute("data-testid", "atlas-row-hindou");
    await expect(rows.last()).toHaveAttribute("data-testid", "atlas-row-musulman");
    await expect(list.getByTestId("atlas-row-juif")).toBeVisible();
    await page.reload();
    await expect(list.getByTestId("portal-list-view-religion")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await list.getByTestId("atlas-row-musulman").click();
    await expect(page).toHaveURL(/\/fr\/musulman/);
  });

  test("ordinateur : bandeau de l'atlas mondial, choix de vue sur une ligne", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fr");
    const banner = page.getByTestId("portal-world-banner");
    await expect(banner).toBeVisible();
    const button = (await page.getByTestId("portal-view-religion").boundingBox())!;
    expect(button.height).toBeLessThan(48);
    await banner.getByTestId("portal-world").click();
    await expect(page).toHaveURL(/\/fr\/mondial/, { timeout: 20_000 });
  });
});
