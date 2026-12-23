import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

/** Ouvre la carte centrée sur le Maroc (calques masqués : l'appui tombe sur le territoire). */
async function openMorocco(page: Page, locale = "fr") {
  await page.goto(`/${locale}/musulman?annee=1099&calques=&z=5&c=-6.5,32`);
  const map = page.getByTestId("atlas-map");
  await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
  const box = (await map.boundingBox())!;
  // Au-dessus du centre : la carte posée en bas (infobulle épinglée) ne couvre pas ce point.
  return { x: box.x + box.width / 2, y: box.y + box.height * 0.4 };
}

/** Second appui espacé du premier : deux appuis rapprochés font un double appui (zoom). */
async function tapAgain(page: Page, at: { x: number; y: number }) {
  await page.waitForTimeout(600);
  await page.touchscreen.tap(at.x, at.y);
}

test.describe("téléphone", () => {
  test("aucun défilement horizontal, en-tête et frise compacts", async ({ page }) => {
    await openMorocco(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    // Légende et calques repliés derrière leurs boutons.
    await expect(page.getByTestId("legend-panel")).toBeHidden();
    await expect(page.getByTestId("map-layers")).toBeHidden();
    await expect(page.getByTestId("legend-toggle")).toBeVisible();
    await expect(page.getByTestId("layers-toggle")).toBeVisible();
    // Cible tactile du bouton de lecture : au moins 44 px.
    const play = (await page.getByRole("button", { name: /lecture/i }).boundingBox())!;
    expect(play.height).toBeGreaterThanOrEqual(44);
  });

  test("barre d'outils en bas : frise repliée derrière la pastille de l'année, recherche", async ({
    page,
  }) => {
    await openMorocco(page);
    // Pied de page masqué sur la carte ; la barre d'outils est collée au bas de l'écran.
    await expect(page.getByTestId("site-footer")).toBeHidden();
    const bar = (await page.getByTestId("map-toolbar").boundingBox())!;
    expect(bar.y + bar.height).toBeCloseTo(page.viewportSize()!.height, 0);
    // Année courte sur une ligne.
    await expect(page.getByTestId("year-line")).toHaveText("1099 · 492-493 H");
    // Repli de la frise : la pastille porte l'année et la rouvre.
    await page.getByTestId("toolbar-year").tap();
    await expect(page.getByTestId("year-slider")).toBeHidden();
    const pill = page.getByTestId("year-pill");
    await expect(pill).toHaveText("1099 · 492-493 H");
    await pill.tap();
    await expect(page.getByTestId("year-slider")).toBeVisible();
    await expect(pill).toHaveCount(0);
    // Flèches des ères : ère suivante, puis précédente (l'année change).
    const step = page.getByTestId("era-step");
    await expect(step).toContainText("Sultanats");
    await step.getByTestId("era-next").tap();
    await expect(step).toContainText("Après les Mongols");
    await step.getByTestId("era-prev").tap();
    await expect(step).toContainText("Sultanats");
    // Recherche depuis la barre.
    await page.getByTestId("toolbar-search").tap();
    await expect(page.getByTestId("search-input")).toBeFocused();
  });

  test("un appui épingle l'infobulle en bas, un second ouvre la fiche en feuille", async ({
    page,
  }) => {
    const at = await openMorocco(page);
    const tooltip = page.getByTestId("map-tooltip");
    await page.touchscreen.tap(at.x, at.y);
    await expect(tooltip).toHaveAttribute("data-pinned", "true");
    await expect(tooltip).toHaveAttribute("data-docked", "true");
    await expect(tooltip).toContainText("Almoravides");
    // Pas de fiche au premier appui.
    const panel = page.getByTestId("polity-panel");
    await expect(panel).toHaveCount(0);
    await tapAgain(page, at);
    await expect(panel).toHaveAttribute("data-slug", "almoravides");
    await expect(panel).toHaveAttribute("data-sheet", "half");
    await expect(tooltip).toHaveCount(0);
    // La feuille tient dans la largeur de l'écran, au-dessus de la frise.
    const sheet = (await panel.boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(sheet.width).toBeLessThanOrEqual(viewport.width);
    const timeline = (await page.getByTestId("year-slider").boundingBox())!;
    expect(sheet.y + sheet.height).toBeLessThanOrEqual(timeline.y);
    // Poignée : un appui l'agrandit, un autre la réduit ; × la ferme.
    await panel.getByTestId("panel-handle").tap();
    await expect(panel).toHaveAttribute("data-sheet", "full");
    // Plein écran : la feuille recouvre la frise, jusqu'au bas de la carte.
    const full = (await panel.boundingBox())!;
    const map = (await page.getByTestId("atlas-map").boundingBox())!;
    expect(full.y + full.height).toBeCloseTo(map.y + map.height, 0);
    await panel.getByTestId("panel-handle").tap();
    await expect(panel).toHaveAttribute("data-sheet", "half");
    await panel.getByTestId("panel-close").tap();
    await expect(panel).toHaveCount(0);
  });

  test("« Ouvrir la fiche » ouvre la feuille depuis l'infobulle", async ({ page }) => {
    const at = await openMorocco(page);
    await page.touchscreen.tap(at.x, at.y);
    await page.getByTestId("map-see-full").tap();
    await expect(page.getByTestId("polity-panel")).toHaveAttribute("data-sheet", "half");
    // Puces des sections : un appui mène à la section, dans la feuille.
    const sections = page.getByTestId("panel-sections");
    await expect(sections).toContainText("Résumé");
    await sections.getByRole("button", { name: "Batailles" }).tap();
    await expect(page.locator("#panel-battles-title")).toBeInViewport();
  });

  test("légende en tiroir, calques en menu", async ({ page }) => {
    await openMorocco(page);
    await page.getByTestId("legend-toggle").tap();
    const legend = page.getByTestId("legend-panel");
    await expect(legend).toBeVisible();
    await expect(legend).toContainText("Almoravides");
    await legend.getByTestId("legend-close").tap();
    await expect(legend).toBeHidden();

    await page.getByTestId("layers-toggle").tap();
    const layers = page.getByTestId("map-layers");
    await expect(layers).toBeVisible();
    // Le menu s'arrête au-dessus de la frise : sa dernière entrée reste visible.
    const menu = (await layers.boundingBox())!;
    const dock = (await page.getByTestId("timeline-dock").boundingBox())!;
    expect(menu.y + menu.height).toBeLessThanOrEqual(dock.y);
    const cities = layers.locator("[data-layer=cities]");
    await expect(cities).toHaveAttribute("aria-pressed", "false");
    await cities.tap();
    await expect(cities).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/calques=villes/);
    // Ouvrir la légende referme le menu des calques.
    await page.getByTestId("legend-toggle").tap();
    await expect(layers).toBeHidden();
  });

  test("un appui sur la frise change l'année", async ({ page }) => {
    await openMorocco(page);
    const slider = (await page.getByTestId("year-slider").boundingBox())!;
    expect(slider.height).toBeGreaterThanOrEqual(28);
    await page.touchscreen.tap(slider.x + slider.width * 0.9, slider.y + slider.height / 2);
    const year = Number((await page.getByTestId("year-line").textContent())!.match(/\d+/)![0]);
    expect(year).toBeGreaterThan(1700);
  });

  test("en arabe : feuille et tiroir de droite à gauche", async ({ page }) => {
    const at = await openMorocco(page, "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.touchscreen.tap(at.x, at.y);
    await expect(page.getByTestId("map-tooltip")).toHaveAttribute("data-pinned", "true");
    await tapAgain(page, at);
    await expect(page.getByTestId("polity-panel")).toHaveAttribute("data-slug", "almoravides");
    await page.getByTestId("panel-close").tap();
    await page.getByTestId("legend-toggle").tap();
    // Tiroir collé au bord droit en arabe.
    const legend = (await page.getByTestId("legend-panel").boundingBox())!;
    expect(legend.x + legend.width).toBeGreaterThanOrEqual(page.viewportSize()!.width - 1);
  });

  test("page d'une dynastie : titre, carte et sommaire d'abord", async ({ page }) => {
    await page.goto("/fr/musulman/dynasties/almoravides");
    const title = (await page.getByTestId("dynasty-title").boundingBox())!;
    const identity = (await page.getByTestId("dynasty-identity").boundingBox())!;
    expect(title.y).toBeLessThan(identity.y);
    await expect(page.getByTestId("dynasty-locate-top")).toBeInViewport();
    const nav = page.getByTestId("section-nav");
    await nav.getByRole("link", { name: "Souverains" }).tap();
    await expect(page.locator("#souverains")).toBeInViewport();
  });

  test("peuples sans frontière connue : un nom par zone, au lieu de ronds", async ({ page }) => {
    await page.goto("/fr/musulman?annee=800&calques=&z=2.6&c=15,55");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const labels = page.getByTestId("map-labels");
    await expect(labels.locator('[data-label="z:samis"]')).toHaveText("Samis");
    await expect(labels.locator('[data-label^="m:samis:"]')).toHaveCount(0);
  });

  test("pages d'entité : texte resserré, sans défilement latéral", async ({ page }) => {
    for (const url of [
      "/fr/musulman/dynasties/abbassides",
      "/ar/musulman/dynasties/abbassides",
      "/fr/musulman/battles",
    ]) {
      await page.goto(url);
      const size = (sel: string) =>
        page
          .locator(sel)
          .first()
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(await size("main")).toBe(15);
      expect(await size("main h1")).toBe(24);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    }
  });

  test("en-tête : flèche retour vers la page parente, menu des langues et des sources", async ({
    page,
  }) => {
    await page.goto("/fr");
    await expect(page.getByTestId("back-button")).toHaveCount(0);
    await expect(page.getByTestId("home-button")).toBeHidden();
    await page.goto("/fr/musulman/dynasties/almoravides");
    await expect(page.getByTestId("back-button")).toHaveAttribute("href", "/fr/musulman");
    await openMorocco(page);
    const back = page.getByTestId("back-button");
    await expect(back).toHaveAttribute("href", "/fr");
    await expect(back).toHaveAccessibleName("Retour au portail");
    // Menu ⋯ : les langues, puis les sources (le pied de page est masqué sur la carte).
    await page.getByTestId("language-switcher").locator("summary").tap();
    await expect(page.getByTestId("menu-sources")).toBeVisible();
    await expect(page.getByRole("link", { name: "English" })).toBeVisible();
  });

  test("recherche : la loupe ouvre le champ en haut de l'écran", async ({ page }) => {
    await page.goto("/fr");
    await page.getByTestId("search-open").click();
    const input = page.getByTestId("search-input");
    await expect(input).toBeFocused();
    await input.fill("ibn khaldoun");
    await page.getByTestId("search-result").first().click();
    await expect(page).toHaveURL(/\/fr\/musulman\/figures\/ibn-khaldoun$/);
  });
});
