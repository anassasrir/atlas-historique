import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Ouvre la carte et attend qu'elle soit prête. */
async function openMap(page: Page, query: string) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/fr/musulman?${query}`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  return map;
}

/** Survole le centre de la carte, là où l'adresse `c=` la cadre, jusqu'à voir l'infobulle. */
async function hoverCenter(page: Page) {
  const box = (await page.getByTestId("atlas-map").boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y + 1);
  await page.mouse.move(x, y);
  return { x, y };
}

test.describe("calques de la carte (3.4)", () => {
  test("boutons des calques : aucun actif par défaut, l'adresse garde ceux qu'on affiche", async ({
    page,
  }) => {
    await openMap(page, "annee=1099");
    const bar = page.getByRole("toolbar", { name: "Calques de la carte" });
    for (const key of ["cities", "monuments", "routes", "naval", "battles", "figures"])
      await expect(bar.locator(`[data-layer="${key}"]`)).toHaveAttribute("aria-pressed", "false");

    await bar.getByRole("button", { name: "Monuments" }).click();
    await expect(bar.locator('[data-layer="monuments"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/calques=monuments/);

    await page.reload();
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    await expect(bar.locator('[data-layer="monuments"]')).toHaveAttribute("aria-pressed", "true");
    await bar.getByRole("button", { name: "Monuments" }).click();
    await expect(page).not.toHaveURL(/calques=/);
  });

  test("un bouton affiche tous les calques, puis les masque", async ({ page }) => {
    await openMap(page, "annee=1099");
    const bar = page.getByRole("toolbar", { name: "Calques de la carte" });
    const all = page.getByTestId("layers-all");
    await expect(all).toHaveText(/Tout afficher/);
    await all.click();
    for (const key of ["cities", "monuments", "routes", "naval", "battles", "figures"])
      await expect(bar.locator(`[data-layer="${key}"]`)).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/calques=villes,monuments,routes,navales,batailles,personnages/);
    await expect(all).toHaveText(/Tout masquer/);
    await all.click();
    await expect(bar.locator('[data-layer="monuments"]')).toHaveAttribute("aria-pressed", "false");
    await expect(page).not.toHaveURL(/calques=/);
  });

  test("siège de Jérusalem en 1099 : infobulle, puis article Wikipédia une fois épinglée", async ({
    page,
  }) => {
    await openMap(page, "annee=1099&z=7&c=35.22,31.78&calques=batailles");
    const tooltip = page.getByTestId("layer-tooltip");
    await expect(async () => {
      await hoverCenter(page);
      await expect(tooltip).toHaveAttribute("data-kind", "battle", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Siège de Jérusalem");
    await expect(tooltip).toContainText("Siège · 1099 / 492-493 H");
    await expect(tooltip).toContainText("Califat fatimide");
    await expect(page.getByTestId("layer-article")).toHaveCount(0);

    const { x, y } = await hoverCenter(page);
    await page.mouse.click(x, y);
    await expect(page.getByTestId("layer-article")).toHaveAttribute(
      "href",
      /^https:\/\/fr\.wikipedia\.org\/wiki\/Si%C3%A8ge_de_J%C3%A9rusalem/,
    );
  });

  test("cadrage dans l'adresse : zoom et centre lus, puis réécrits au déplacement", async ({
    page,
  }) => {
    await openMap(page, "annee=1099&z=5.00&c=35.00,32.00");
    await expect(page).toHaveURL(/z=5\.00&c=35\.00,32\.00/);
    await page.getByTestId("atlas-map").locator("canvas").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page).not.toHaveURL(/c=35\.00,32\.00/);
    await expect(page).toHaveURL(/z=5\.00&c=\d+\.\d{2},\d+\.\d{2}/);
  });

  test("villes : Damas capitale omeyyade en 700, pas encore en 650", async ({ page }) => {
    await openMap(page, "annee=700&calques=villes&z=7&c=36.29,33.51");
    const tooltip = page.getByTestId("layer-tooltip");
    await expect(async () => {
      await hoverCenter(page);
      await expect(tooltip).toHaveAttribute("data-kind", "city", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Damas");
    await expect(tooltip).toContainText("Capitale :");

    await openMap(page, "annee=650&calques=villes&z=7&c=36.29,33.51");
    await hoverCenter(page);
    await page.waitForTimeout(500);
    await expect(tooltip).toHaveCount(0);
  });

  test("personnages : Ibn Battuta à Fès en 1340, dans la fiche des Mérinides", async ({ page }) => {
    await openMap(page, "annee=1340&calques=personnages&z=7&c=-5.003,34.043");
    const tooltip = page.getByTestId("layer-tooltip");
    await expect(async () => {
      await hoverCenter(page);
      await expect(tooltip).toHaveAttribute("data-kind", "figure", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Ibn Battuta");
    await expect(tooltip).toContainText("1304 / 703-704 H");
    await expect(tooltip).toContainText("explorateur");
    await expect(tooltip).toContainText("Dynastie : Mérinides");

    // Clic à côté du repère : la fiche de la dynastie le liste parmi ses personnages.
    const { x, y } = await hoverCenter(page);
    await page.mouse.click(x + 120, y + 80);
    const panel = page.getByTestId("polity-panel");
    await expect(panel).toHaveAttribute("data-slug", "merinides");
    await expect(panel.getByTestId("panel-people")).toContainText("Ibn Battuta");
    // Personnage célèbre : sa fiche remplace celle de la dynastie, il est situé sur la carte.
    await panel.getByTestId("panel-person").filter({ hasText: "Ibn Battuta" }).click();
    await expect(page.getByTestId("figure-panel")).toContainText("Ibn Battuta");
    await expect(panel).toHaveCount(0);
    await expect(page.getByTestId("map-focus")).toContainText("Ibn Battuta");
  });

  test("personnages : Fatima al-Fihriya à Fès en 859, absente en 900", async ({ page }) => {
    await openMap(page, "annee=859&calques=personnages&z=7&c=-5.003,34.043");
    const tooltip = page.getByTestId("layer-tooltip");
    await expect(async () => {
      await hoverCenter(page);
      await expect(tooltip).toHaveAttribute("data-kind", "figure", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Fatima");
    await expect(tooltip).toContainText("Idrissides");

    await openMap(page, "annee=900&calques=personnages&z=7&c=-5.003,34.043");
    await hoverCenter(page);
    await page.waitForTimeout(500);
    await expect(tooltip).toHaveCount(0);
  });

  test("routes : Darb Zubayda en 900, ses principaux échanges dans l'infobulle", async ({
    page,
  }) => {
    // Point de passage du tracé : la courbe lissée passe par chaque étape saisie.
    await openMap(page, "annee=900&calques=routes&z=8&c=43.40,30.20");
    const tooltip = page.getByTestId("layer-tooltip");
    await expect(async () => {
      await hoverCenter(page);
      await expect(tooltip).toHaveAttribute("data-kind", "route", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Darb Zubayda");
    await expect(tooltip.getByTestId("route-goods")).toContainText(
      "Principaux échanges : pèlerins · textiles · or · argent (métal) · encens · parfums",
    );
  });

  test("sources : routes commerciales avec leurs dates et leurs ouvrages", async ({ page }) => {
    await page.goto("/fr/sources");
    const row = page.getByTestId("routes").locator('[data-route="route-de-la-soie"]');
    await expect(row).toContainText("Route de la soie");
    await expect(row).toContainText("650 – 1500");
    await expect(row.locator("li").first()).toBeVisible();
  });
});

test.describe("repères nommés par siège", () => {
  test("Maghraouas à Fès en 1042 : siège, source, au-dessus du médaillon de la Qarawiyyine", async ({
    page,
  }) => {
    await openMap(page, "annee=1042&z=7&c=-5.003,34.043");
    const tooltip = page.getByTestId("map-tooltip");
    await expect(async () => {
      await hoverCenter(page);
      await expect(tooltip.getByTestId("map-seat")).toContainText("Fès", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Maghraouas");
    await expect(tooltip.getByTestId("map-seat")).toContainText("1069");
    await expect(tooltip.getByTestId("map-point-source")).toContainText("Encyclopédie berbère");

    // Légende : une ligne par dynastie, même avec deux sièges ; fond sans frontière expliqué.
    const legend = page.getByTestId("map-legend");
    await expect(legend.locator('[data-slug="maghraouas"]')).toHaveCount(1);
    await expect(legend.locator('[data-slug="banou-ifren"]')).toHaveCount(1);
    await expect(page.getByTestId("map-legend-unknown")).toContainText("Pas de frontière connue");
    await expect(page.getByTestId("map-labels")).toContainText("Maghraouas");
  });

  test("Maghraouas : présents jusqu'à la prise de Fès en 1069, absents en 1070", async ({
    page,
  }) => {
    await openMap(page, "annee=1056");
    const legend = page.getByTestId("map-legend");
    await expect(legend.locator('[data-slug="maghraouas"]')).toHaveCount(1);
    await page.getByTestId("year-slider").press("ArrowRight");
    await expect(page.getByRole("heading", { name: "Territoires en 1057" })).toBeVisible();
    // Fès reste aux Maghraouas jusqu'en 1069.
    await expect(legend.locator('[data-slug="maghraouas"]')).toHaveCount(1);
    await page.goto("/fr/musulman?annee=1070");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    await expect(legend.locator('[data-slug="maghraouas"]')).toHaveCount(0);
  });
});

test.describe("zones reconstituées (décision 0006)", () => {
  test("Moyen Atlas en 1042 : zone des Maghraouas, approximative, sièges et source", async ({
    page,
  }) => {
    // Entre Fès et Sijilmassa, loin des ronds : seule la zone est sous le pointeur.
    await openMap(page, "annee=1042&calques=&z=7&c=-4.60,33.20");
    const tooltip = page.getByTestId("map-tooltip");
    await expect(async () => {
      await hoverCenter(page);
      await expect(tooltip.getByTestId("map-extent")).toContainText("approximative", {
        timeout: 500,
      });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Maghraouas");
    await expect(tooltip.getByTestId("map-seat")).toContainText("Fès · Sijilmassa");
    await expect(tooltip.getByTestId("map-point-source")).toContainText("Encyclopédie berbère");
  });
});

test.describe("Nûl Lamta (Asrir), oued Noun (AV-3-044)", () => {
  test("zone en 1000, repère seul sous les Almoravides en 1100, absent en 1300", async ({
    page,
  }) => {
    // À l'ouest d'Asrir, loin du rond : seule la zone est sous le pointeur.
    await openMap(page, "annee=1000&calques=&z=7&c=-10.60,28.80");
    const tooltip = page.getByTestId("map-tooltip");
    await expect(async () => {
      await hoverCenter(page);
      await expect(tooltip).toContainText("Nûl Lamta (Asrir)", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip.getByTestId("map-extent")).toContainText("approximative");

    const legend = page.getByTestId("map-legend");
    await expect(legend.locator('[data-slug="nul-lamta"]')).toHaveCount(1);
    await openMap(page, "annee=1100");
    await expect(legend.locator('[data-slug="nul-lamta"]')).toHaveCount(1);
    await expect(page.getByTestId("map-labels")).toContainText("Nûl Lamta");
    await openMap(page, "annee=1300");
    await expect(legend.locator('[data-slug="nul-lamta"]')).toHaveCount(0);
  });

  test("recherche « asrir » : la fiche de Nûl Lamta", async ({ page }) => {
    await page.goto("/fr/musulman");
    await page.getByTestId("search-input").fill("asrir");
    await expect(page.getByTestId("search-result").first()).toContainText("Nûl Lamta (Asrir)");
  });
});
