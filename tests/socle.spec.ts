import { expect, test, type Page } from "@playwright/test";

/** Chargement de la carte (MapLibre et données, 400 Ko) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

test.describe("portail", () => {
  test("affiche 6 atlas dont 3 actifs, le mondial en premier", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Atlas historique/i);
    const cards = page.locator("[data-testid^=atlas-card-]");
    await expect(cards).toHaveCount(6);
    await expect(cards.first()).toHaveAttribute("data-testid", "atlas-card-mondial");
    await expect(page.getByTestId("atlas-card-africain")).toContainText("Atlas du monde africain");
    await expect(page.locator("[data-status=active]")).toHaveCount(3);
    await expect(page.getByTestId("atlas-card-musulman")).toContainText("Explorer l’atlas");
    await expect(page.getByTestId("atlas-card-europeen")).toContainText("Explorer l’atlas");
    await expect(page.getByTestId("atlas-card-ameriques")).toContainText("Explorer l’atlas");
    await expect(page.getByTestId("atlas-card-asiatique")).toContainText("Bientôt disponible");
  });

  test("la racine redirige vers une langue préfixée", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/(fr|en|ar)$/);
  });

  test("chaque carte d'atlas a son illustration, servie depuis /maps", async ({
    page,
    request,
  }) => {
    await page.goto("/fr");
    await expect(page.locator("[data-testid^=atlas-card-] [data-testid^=map-art-]")).toHaveCount(6);
    for (const slug of ["mondial", "musulman", "africain"]) {
      const response = await request.get(`/maps/${slug}.svg`);
      expect(response.ok()).toBe(true);
      expect(await response.text()).toContain("<svg");
    }
  });

  test("le pied de page affiche la version", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.getByTestId("app-version")).toHaveText(/Version \d+\.\d+\.\d+/);
  });
});

test.describe("arabe", () => {
  test("/ar passe en droite à gauche", async ({ page }) => {
    await page.goto("/ar");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("أطلس التاريخ");
  });

  test("frise en arabe : année hégirienne et siècle", async ({ page }) => {
    await page.goto("/ar/musulman?annee=1099");
    // Les isolats bidirectionnels (U+2066…U+2069) gardent « 492-493 » dans le bon ordre.
    const line = await page.getByTestId("year-line").textContent();
    expect(line).toContain("\u2066492-493\u2069");
    expect(line?.replace(/[\u2066-\u2069]/g, "")).toBe(
      "سنة 1099 م / 492-493 هـ (القرن 11 / القرن 5 هـ)",
    );
  });
});

test.describe("atlas du monde musulman", () => {
  test("frise : 1099 = 492-493 H, XIe siècle, Ve siècle de l'Hégire", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("year-line")).toHaveText(
      "Année 1099 ap. J.-C. / 492-493 H (XIe siècle / Ve siècle H.)",
    );
  });

  test("carte : territoires de 1099, puis 1109 sans recharger les données", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (r) => requests.push(r.url()));
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const legend = page.getByTestId("map-legend");
    for (const slug of ["almoravides", "fatimides", "seldjoukides"])
      await expect(legend.locator(`[data-slug="${slug}"]`)).toBeVisible();
    await expect(legend).toContainText("Almoravides");

    await page.getByTestId("year-slider").press("PageUp");
    await expect(page.getByRole("heading", { name: "Territoires en 1109" })).toBeVisible();
    await expect(legend.locator('[data-slug="almoravides"]')).toBeVisible();
    // Un fichier par siècle, lu une seule fois : 1000 (et 1100 préchargé), jamais le fichier entier.
    expect(
      requests.filter((u) => u.includes("/atlas/musulman/territories/1000.json")),
    ).toHaveLength(1);
    expect(requests.filter((u) => u.includes("/atlas/musulman/territories.json"))).toHaveLength(0);
  });

  test("survol : l'infobulle nomme la dynastie (Égypte en 1099 : Fatimides)", async ({ page }) => {
    // Calques masqués (?calques=) : la route du Nil passerait avant le territoire au survol.
    await page.goto("/fr/musulman?annee=1099&calques=");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    // Projection Web Mercator du cadrage initial (centre 30° E, 30° N, zoom 3, tuiles de 512 px).
    const box = (await map.boundingBox())!;
    const world = 512 * 2 ** 3;
    const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
    const x = box.x + box.width / 2 + ((31 - 30) / 360) * world;
    const y = box.y + box.height / 2 - ((merc(27) - merc(30)) / (2 * Math.PI)) * world;
    await page.mouse.move(x, y);
    const tooltip = page.getByTestId("map-tooltip");
    await expect(tooltip).toContainText("Califat fatimide");
    await expect(tooltip).toContainText("–");
    await page.getByTestId("map-legend").locator('[data-slug="almoravides"]').hover();
    await expect(page.getByTestId("map-legend").locator('[data-slug="almoravides"]')).toHaveClass(
      /bg-surface/,
    );
  });

  test("voisins en gris : l'Anatolie de 756 est byzantine, hors de l'atlas", async ({ page }) => {
    await page.goto("/fr/musulman?annee=756");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    await expect(page.getByTestId("map-legend")).toContainText("Autres États");
    const box = (await map.boundingBox())!;
    const world = 512 * 2 ** 3;
    const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
    const x = box.x + box.width / 2 + ((32 - 30) / 360) * world;
    const y = box.y + box.height / 2 - ((merc(39) - merc(30)) / (2 * Math.PI)) * world;
    const tooltip = page.getByTestId("map-tooltip");
    await expect(async () => {
      await page.mouse.move(x, y + 1);
      await page.mouse.move(x, y);
      await expect(tooltip).toContainText("byzantin", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Hors de l’atlas");
  });

  test("repère nommé : le royaume de l'Aurès en 690, étendue inconnue", async ({ page }) => {
    // Calques masqués : la bataille de Vescera (682) est tout près du repère.
    await page.goto("/fr/musulman?annee=690&calques=");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    await expect(
      page.getByTestId("map-legend").locator('[data-slug="royaume-de-l-aures"]'),
    ).toBeVisible();
    const box = (await map.boundingBox())!;
    const world = 512 * 2 ** 3;
    const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
    const x = box.x + box.width / 2 + ((6.35 - 30) / 360) * world;
    const y = box.y + box.height / 2 - ((merc(35.25) - merc(30)) / (2 * Math.PI)) * world;
    const tooltip = page.getByTestId("map-tooltip");
    await expect(async () => {
      await page.mouse.move(x, y + 1);
      await page.mouse.move(x, y);
      await expect(tooltip).toContainText("Aurès", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("484 – 703");
    await expect(tooltip).toContainText("Étendue inconnue");
    // Après 703, le repère disparaît.
    await page.goto("/fr/musulman?annee=710");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    await expect(
      page.getByTestId("map-legend").locator('[data-slug="royaume-de-l-aures"]'),
    ).toHaveCount(0);
  });

  test("États contemporains : Algérie en couleur, Sahara occidental marocain avec sa note", async ({
    page,
  }) => {
    // Fenêtre large : le Sahara occidental sort de sous la légende.
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/musulman?annee=2000");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    const legend = page.getByTestId("map-legend");
    await expect(legend.locator('[data-slug="algerie"]')).toBeVisible();
    await expect(legend.locator('[data-slug="irak"]')).toBeVisible();
    const box = (await map.boundingBox())!;
    const world = 512 * 2 ** 3;
    const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
    const x = box.x + box.width / 2 + ((-13 - 30) / 360) * world;
    const y = box.y + box.height / 2 - ((merc(25) - merc(30)) / (2 * Math.PI)) * world;
    const tooltip = page.getByTestId("map-tooltip");
    await expect(async () => {
      await page.mouse.move(x, y + 1);
      await page.mouse.move(x, y);
      await expect(tooltip.getByTestId("map-note")).toContainText("Statut contesté", {
        timeout: 500,
      });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Royaume du Maroc");
    // Emblème Commons ; son attribution est sur la page des sources.
    await expect(tooltip.getByTestId("map-emblem")).toHaveAttribute("src", /wikimedia\.org/);
  });

  test("Palestine : territoire occupé en 1990, avec la note de l'ONU", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1990");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    await expect(page.getByTestId("map-legend").locator('[data-slug="palestine"]')).toBeVisible();
    await expect(page.getByTestId("map-legend")).toContainText("République islamique d'Iran");
  });

  test("Sinaï occupé en 1979 : territoire égyptien, avec sa note", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1979");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    const box = (await map.boundingBox())!;
    const world = 512 * 2 ** 3;
    const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
    const x = box.x + box.width / 2 + ((33.8 - 30) / 360) * world;
    const y = box.y + box.height / 2 - ((merc(29.5) - merc(30)) / (2 * Math.PI)) * world;
    const tooltip = page.getByTestId("map-tooltip");
    await expect(async () => {
      await page.mouse.move(x, y + 1);
      await page.mouse.move(x, y);
      await expect(tooltip.getByTestId("map-note")).toContainText("Territoire égyptien occupé", {
        timeout: 500,
      });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip).toContainText("Sous occupation militaire");
  });

  /** Survole un point (lng, lat) de la vue par défaut (centre 30°E 30°N, zoom 3). */
  async function hoverLngLat(page: Page, lng: number, lat: number, check: () => Promise<void>) {
    const map = page.getByTestId("atlas-map");
    const box = (await map.boundingBox())!;
    const world = 512 * 2 ** 3;
    const merc = (l: number) => Math.log(Math.tan(Math.PI / 4 + (l * Math.PI) / 360));
    const x = box.x + box.width / 2 + ((lng - 30) / 360) * world;
    const y = box.y + box.height / 2 - ((merc(lat) - merc(30)) / (2 * Math.PI)) * world;
    await expect(async () => {
      await page.mouse.move(x, y + 1);
      await page.mouse.move(x, y);
      await check();
    }).toPass({ timeout: 10_000 });
  }

  test("Égypte en 1175 : ayyoubide (Saladin), plus zengide ni fatimide (AV-3-036)", async ({
    page,
  }) => {
    // Calques masqués : une route ou un médaillon passerait avant le territoire au survol.
    await page.goto("/fr/musulman?annee=1175&calques=");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    const legend = page.getByTestId("map-legend");
    await expect(legend.locator('[data-slug="ayyoubides"]')).toBeVisible();
    await expect(legend.locator('[data-slug="fatimides"]')).toHaveCount(0);
    await expect(legend.locator('[data-slug="mahdides"]')).toHaveCount(0);
    const tooltip = page.getByTestId("map-tooltip");
    await hoverLngLat(page, 31, 26.5, () =>
      expect(tooltip).toContainText("Ayyoubides", { timeout: 500 }),
    );
  });

  test("Mamelouks en 1518 : forme prolongée par la source, hors légende", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1518&calques=");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    await expect(page.getByTestId("map-legend").locator('[data-slug="mamelouks"]')).toHaveCount(0);
    const tooltip = page.getByTestId("map-tooltip");
    await hoverLngLat(page, 31.08, 26.53, () =>
      expect(tooltip.getByTestId("map-beyond-end")).toContainText("finie en 1517", {
        timeout: 500,
      }),
    );
  });

  test("Almoravides en 1099 : dates hégiriennes, souverain, résumé, panneau au clic", async ({
    page,
  }) => {
    // Fenêtre large : le Maroc sort de sous la légende.
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/musulman?annee=1099");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    const box = (await map.boundingBox())!;
    const world = 512 * 2 ** 3;
    const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
    // Au sud de Marrakech : son médaillon (calque des villes) passe avant le territoire.
    const x = box.x + box.width / 2 + ((-8 - 30) / 360) * world;
    const y = box.y + box.height / 2 - ((merc(29.5) - merc(30)) / (2 * Math.PI)) * world;
    const tooltip = page.getByTestId("map-tooltip");
    await expect(async () => {
      await page.mouse.move(x, y + 1);
      await page.mouse.move(x, y);
      await expect(tooltip.getByTestId("map-ruler")).toContainText("Youssef", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect(tooltip.getByTestId("map-dates")).toContainText(" H");
    await expect(tooltip.getByTestId("map-summary")).toContainText("Almoravides");
    // Crédits sur la page des sources, pas dans l’infobulle ni la fiche.
    await expect(tooltip).not.toContainText("CC BY-SA");
    await expect(tooltip.getByTestId("map-capitals")).toContainText("Marrakech");
    await expect(tooltip).toContainText("Voir la fiche complète");
    // Clic : le panneau de la dynastie s'ouvre (maquette 02) et l'infobulle reste épinglée,
    // son lien « Voir la fiche complète » cliquable.
    await page.mouse.click(x, y);
    const panel = page.getByTestId("polity-panel");
    await expect(panel).toHaveAttribute("data-slug", "almoravides");
    await expect(tooltip).toHaveAttribute("data-pinned", "true");
    await page.mouse.move(x + 200, y + 200);
    await tooltip.getByTestId("map-see-full").click();
    await expect(tooltip).toHaveCount(0);
    await expect(panel.getByRole("heading", { level: 2 })).toBeFocused();
    await expect(panel.getByTestId("panel-ruler-now")).toContainText("Youssef");
    await expect(panel.getByTestId("panel-intro")).toContainText("Almoravides");
    await expect(panel).not.toContainText("CC BY-SA");
    // Illustration d'époque (Commons) : qoubba almoravide de Marrakech.
    await expect(panel.getByTestId("panel-image")).toHaveAttribute("src", /Koubba/);
    await expect(panel.getByTestId("panel-battles")).toContainText("Castille");
    // Un souverain mène à son avènement ; une bataille à son année, située sur la carte.
    await panel.getByTestId("panel-ruler").filter({ hasText: "Ali ben Youssef" }).click();
    await expect(page.getByTestId("year-line")).toContainText("1106");
    await panel.getByTestId("panel-battle").filter({ hasText: "Uclès" }).click();
    await expect(page.getByTestId("year-line")).toContainText("1108");
    await expect(page).toHaveURL(/annee=1108/);
    await expect(page.getByTestId("map-focus")).toContainText("Uclès");
    await expect(panel).toHaveAttribute("data-slug", "almoravides");
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(page.getByTestId("map-focus")).toHaveCount(0);
  });

  test("un texte sélectionné ne bloque pas le glissement du curseur", async ({ page }) => {
    // Chromium sans écran sous Linux (CI) : `mouse.move` reste bloqué dès qu'un glisser natif
    // démarre, quel que soit le site. Test joué en local (Windows, macOS) ; à reprendre avec
    // `locator.dragTo` ou des événements pointeur simulés.
    test.fixme(process.platform === "linux", "mouse.move bloqué par le glisser natif sous Linux");
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/musulman?annee=724&calques=");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    // Texte sélectionné (dans la fiche, la frise…) : le navigateur le faisait glisser au lieu
    // du curseur, bloqué à l'année de départ.
    await page.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents(
        document.querySelector("[data-testid=year-slider]")!.closest("section")!,
      );
      getSelection()!.addRange(range);
    });
    const box = (await page.getByTestId("year-slider").boundingBox())!;
    const y = box.y + box.height / 2;
    let x = box.x + box.width * 0.21;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 0; i < 40; i++) await page.mouse.move((x += 3), y);
    await page.mouse.up();
    // Au-delà des Omeyyades (750).
    const year = Number((await page.getByTestId("year-line").textContent())!.match(/\d+/)![0]);
    expect(year).toBeGreaterThan(780);
  });

  test("après un clic sur la carte, les flèches font toujours avancer la frise", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/musulman?annee=1099&calques=");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    const box = (await map.boundingBox())!;
    const world = 512 * 2 ** 3;
    const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
    const x = box.x + box.width / 2 + ((-8 - 30) / 360) * world;
    const y = box.y + box.height / 2 - ((merc(29.5) - merc(30)) / (2 * Math.PI)) * world;
    const year = page.getByTestId("year-line");
    const panel = page.getByTestId("polity-panel");
    await expect(async () => {
      await page.mouse.click(x, y);
      await expect(panel).toHaveAttribute("data-slug", "almoravides", { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    // La carte ne garde pas le focus : les flèches déplacent l'année, pas la carte.
    await page.keyboard.press("ArrowRight");
    await expect(year).toContainText("1100");
    // Curseur des règnes (fin des Almoravides : 1147) : la frise continue au-delà.
    await panel.getByTestId("panel-reign-slider").focus();
    for (let i = 0; i < 6; i++) await page.keyboard.press("PageUp");
    await expect(year).toContainText("1160");
    // Fiche fermée : toujours la frise.
    await panel.getByTestId("panel-close").click();
    await expect(panel).toHaveCount(0);
    await page.keyboard.press("PageDown");
    await expect(year).toContainText("1150");
    await expect(page).toHaveURL(/annee=1150/);
  });

  test("protectorat : le Maroc garde sa couleur avec la mention, jusqu'à l'indépendance", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    const tooltip = page.getByTestId("map-tooltip");
    const hover = async (year: number, name: string) => {
      await page.goto(`/fr/musulman?annee=${year}&calques=&z=5&c=-6.5,32`);
      const map = page.getByTestId("atlas-map");
      await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
      const box = (await map.boundingBox())!;
      // Centre de la carte : Maroc central, entre Casablanca et Béni Mellal.
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await expect(async () => {
        await page.mouse.move(x, y + 1);
        await page.mouse.move(x, y);
        await expect(tooltip).toContainText(name, { timeout: 500 });
      }).toPass({ timeout: 10_000 });
    };
    await hover(1930, "Dynastie alaouite");
    await expect(tooltip.getByTestId("map-dependency")).toHaveText("(protectorat français)");
    await expect(page.getByTestId("map-legend").locator('[data-slug="alaouites"]')).toContainText(
      "protectorat espagnol",
    );
    // Indépendant : royaume du Maroc, sans mention.
    await hover(1960, "Royaume du Maroc");
    await expect(tooltip.getByTestId("map-dependency")).toHaveCount(0);
  });

  test("panneau en arabe : de droite à gauche, titres arabes", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/ar/musulman?annee=1099");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    // Ouverture par le nom écrit sur la carte : centre du territoire, sans calcul de projection.
    const label = (await page
      .getByTestId("map-labels")
      .locator('[data-label="p:almoravides"]')
      .boundingBox())!;
    await page.mouse.click(label.x + label.width / 2, label.y + label.height / 2);
    const panel = page.getByTestId("polity-panel");
    await expect(panel).toHaveAttribute("data-slug", "almoravides");
    await expect(panel).toContainText("أبرز المعارك");
    await expect(panel.getByTestId("panel-battles")).toContainText("أقليش");
    await panel.getByTestId("panel-close").click();
    await expect(panel).toHaveCount(0);
  });

  test("noms sur la carte : dynasties de 1099, voisins et mers, sans chevauchement", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const labels = page.getByTestId("map-labels");
    await expect(labels.locator('[data-label="p:almoravides"]')).toHaveText("ALMORAVIDES");
    await expect(labels.locator('[data-label="s:mediterranee"]')).toHaveText("Mer Méditerranée");
    await expect(labels.locator('[data-label^="n:"]').first()).toBeVisible();
    // Aucun nom ne chevauche un autre ni la légende.
    const boxes = await labels
      .locator("[data-label]")
      .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().toJSON() as DOMRect));
    const legend = (await page.getByTestId("map-legend").boundingBox())!;
    // La frise est posée sur la carte (maquette 02) ; aucun nom dessous.
    const timeline = (await page
      .getByTestId("atlas-map")
      .getByRole("region", { name: "Frise chronologique" })
      .boundingBox())!;
    const hit = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
      a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    boxes.forEach((a, i) => {
      expect(hit(a, legend)).toBe(false);
      expect(hit(a, timeline)).toBe(false);
      boxes.slice(i + 1).forEach((b) => expect(hit(a, b)).toBe(false));
    });
  });

  test("fond de carte : relief ombré, frontières actuelles masquables", async ({ page }) => {
    const failed: string[] = [];
    page.on("response", (r) => {
      if (r.url().includes("/atlas/relief/") && !r.ok()) failed.push(r.url());
    });
    const relief = page.waitForResponse((r) =>
      /\/atlas\/relief\/\d+\/\d+\/\d+\.webp$/.test(r.url()),
    );
    const loaded = page.waitForResponse((r) => r.url().endsWith("/atlas/borders.json") && r.ok());
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    await loaded;
    expect((await relief).ok()).toBe(true);
    expect(failed).toEqual([]);
    const toggle = page.getByTestId("borders-toggle");
    await expect(toggle).toBeChecked();
    await page.getByText("Frontières actuelles").click();
    await expect(toggle).not.toBeChecked();
  });

  test("noms sur la carte en arabe", async ({ page }) => {
    await page.goto("/ar/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    await expect(page.getByTestId("map-labels").locator('[data-label="s:rouge"]')).toHaveText(
      "البحر الأحمر",
    );
  });

  test("Page suivante sur le curseur : 1109, sans requête serveur", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const documents: string[] = [];
    page.on("request", (r) => {
      if (r.resourceType() === "document" || r.url().includes("_rsc")) documents.push(r.url());
    });
    await page.getByTestId("year-slider").press("PageUp");
    await expect(page.getByTestId("year-line")).toContainText("1109");
    await expect(page).toHaveURL(/annee=1109/);
    expect(documents).toEqual([]);
  });

  test("curseur : 1453, ère et territoires suivent", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("era")).toHaveText("Sultanats");
    await page.getByTestId("year-line").click();
    await page.locator("#annee").fill("1453");
    await page.locator("#annee").press("Enter");
    await expect(page.getByTestId("year-line")).toContainText("Année 1453 ap. J.-C.");
    await expect(page.getByTestId("era")).toHaveText("Après les Mongols");
    await expect(page.getByTestId("era")).toHaveAttribute("title", /Mongols/);
    await expect(page.getByRole("heading", { name: "Territoires en 1453" })).toBeVisible();
    await expect(page).toHaveURL(/annee=1453/);
    await page.getByTestId("year-slider").press("ArrowRight");
    await expect(page.getByTestId("year-line")).toContainText("1454");
  });

  test("lecture automatique puis pause", async ({ page }) => {
    await page.goto("/fr/musulman?annee=700");
    await page.getByRole("button", { name: "Lecture", exact: true }).click();
    await expect(page.getByTestId("year-line")).not.toContainText("Année 700 ", { timeout: 3000 });
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    const paused = await page.getByTestId("year-line").textContent();
    await page.waitForTimeout(500);
    await expect(page.getByTestId("year-line")).toHaveText(paused!);
  });

  test("changer de langue après le curseur garde l'année", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1099");
    await page.getByTestId("year-slider").press("PageDown");
    await expect(page).toHaveURL(/annee=1089/);
    await page.getByRole("link", { name: "AR", exact: true }).click();
    await expect(page).toHaveURL(/\/ar\/musulman\?annee=1089/);
  });

  test("saisie directe d'une année", async ({ page }) => {
    await page.goto("/fr/musulman");
    await page.getByTestId("year-line").click();
    await page.getByLabel("Aller à l’année").fill("1453");
    await page.getByLabel("Aller à l’année").press("Enter");
    await expect(page.getByTestId("year-line")).toContainText(
      "856-857 H (XVe siècle / IXe siècle H.)",
    );
    // Échap annule la saisie sans changer d'année.
    await page.getByTestId("year-line").click();
    await page.getByLabel("Aller à l’année").fill("700");
    await page.getByLabel("Aller à l’année").press("Escape");
    await expect(page.getByTestId("year-line")).toContainText("1453");
  });

  test("avant l'Hégire, et bornage à 610", async ({ page }) => {
    await page.goto("/fr/musulman?annee=100");
    await expect(page.getByTestId("year-line")).toHaveText(
      "Année 610 ap. J.-C. (VIIe siècle) — avant l’Hégire",
    );
  });

  test("changer de langue garde l'année", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1250");
    await page.getByRole("link", { name: "EN", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/musulman\?annee=1250/);
    await expect(page.getByTestId("year-line")).toContainText("Year 1250 CE");
  });
});

test.describe("atlas à venir et pages annexes", () => {
  test("/fr/asiatique : bientôt disponible", async ({ page }) => {
    await page.goto("/fr/asiatique");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bientôt disponible");
  });

  test("atlas inconnu : 404", async ({ page }) => {
    const response = await page.goto("/fr/inconnu");
    expect(response?.status()).toBe(404);
    await expect(page.getByText("Page introuvable")).toBeVisible();
  });

  test("sources et licences", async ({ page }) => {
    await page.goto("/fr/sources");
    await expect(page.getByText(/Cliopatria/)).toBeVisible();
    await expect(page.getByText(/CC BY-NC-SA 4.0/)).toBeVisible();
    // Crédits par dynastie : article du résumé, illustration et emblème, avec auteur et licence.
    const row = page.getByTestId("credits").locator('[data-slug="almoravides"]');
    await expect(row.getByRole("link", { name: "Wikipédia (français)" })).toHaveAttribute(
      "href",
      /^https:\/\/fr\.wikipedia\.org\/wiki\//,
    );
    await expect(row.locator('a[href*="Almoravid_Koubba"]')).toContainText("CC BY-SA");
  });

  test("la carte renvoie aux crédits", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByRole("link", { name: "Sources et crédits" })).toHaveAttribute(
      "href",
      "/fr/sources",
    );
  });

  test("page de design non indexée", async ({ page }) => {
    await page.goto("/fr/design");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("/api/health", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(await response.json()).toMatchObject({
      status: "ok",
      database: {
        status: "ok",
        postgis: expect.stringMatching(/^3\./),
        entities: expect.any(Number),
        territories: expect.any(Number),
      },
    });
  });
});
