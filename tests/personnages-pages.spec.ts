import { expect, test } from "@playwright/test";

test.describe("Pages des personnages (étape 4b)", () => {
  test("Ibn Khaldoun : vie, contemporain, biographie, dynastie", async ({ page }) => {
    await page.goto("/fr/musulman/figures/ibn-khaldoun");
    const title = page.getByTestId("figure-page-title");
    await expect(title).toContainText("Ibn Khaldoun");
    await expect(title).not.toContainText(/\p{Script=Arabic}/u);
    await expect(page.getByTestId("figure-page-life")).toContainText("1332");
    await expect(page.getByTestId("figure-page-life")).toContainText("1406");
    await expect(page.getByTestId("figure-page-contemporary")).toContainText("Chaucer");
    await expect(page.getByTestId("figure-page-bio")).toContainText("historien");
    await expect(page.getByTestId("figure-page-contemporaries")).not.toBeEmpty();
    await page.getByTestId("figure-page-dynasty").click();
    await expect(page).toHaveURL(/\/fr\/musulman\/dynasties\/mamelouks$/);
  });

  test("« Situer sur la carte » : milieu de la vie, sur son lieu", async ({ page }) => {
    await page.goto("/fr/musulman/figures/ibn-khaldoun");
    await page.getByTestId("figure-page-locate").click();
    await expect(page).toHaveURL(/\/fr\/musulman\?annee=1369&z=6&c=31\.236,30\.044$/);
  });

  test("liste par siècle, puis page d'un personnage", async ({ page }) => {
    await page.goto("/fr/musulman/figures");
    await expect(
      page.getByRole("heading", { level: 2, name: "XIVe siècle", exact: true }),
    ).toBeVisible();
    await page.getByTestId("figure-link").filter({ hasText: "Ibn Battuta" }).first().click();
    await expect(page).toHaveURL(/\/fr\/musulman\/figures\/ibn-battuta$/);
  });

  test("la page d'une dynastie mène à celles de ses personnages", async ({ page }) => {
    await page.goto("/fr/musulman/dynasties/almoravides");
    await page.getByTestId("dynasty-figures").getByRole("link").first().click();
    await expect(page).toHaveURL(/\/fr\/musulman\/figures\/[a-z0-9-]+$/);
    await expect(page.getByTestId("figure-page-title")).toBeVisible();
  });

  test("la fiche de la carte mène à la page complète", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/musulman?annee=1380");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: 15_000,
    });
    await page.getByTestId("famous-toggle").click();
    await page.getByTestId("famous-item").filter({ hasText: "Ibn Khaldoun" }).click();
    await page.getByTestId("figure-full-page").click();
    await expect(page).toHaveURL(/\/fr\/musulman\/figures\/ibn-khaldoun$/);
  });

  test("en arabe, de droite à gauche", async ({ page }) => {
    await page.goto("/ar/musulman/figures/ibn-khaldoun");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByTestId("figure-page-title")).toContainText("ابن خلدون");
  });
});

test.describe("Personnalités modernes des Amériques (ticket 93)", () => {
  test.use({ viewport: { width: 1600, height: 900 } });

  test("page d'un pays : personnalités groupées par domaine", async ({ page }) => {
    await page.goto("/fr/ameriques/dynasties/colombie");
    const figures = page.getByTestId("dynasty-figures");
    await expect(figures.locator("[data-domain=musique]")).toContainText("Shakira");
    await expect(figures.locator("[data-domain=arts]")).toContainText("Fernando Botero");
    await expect(figures.locator("[data-domain=criminalite]")).toContainText("Pablo Escobar");
    // Personne vivante : pas de « ? » à la place de la mort.
    await expect(figures.locator("[data-domain=musique]")).toContainText("1977 –chanteuse");
    await figures.getByRole("link", { name: "Shakira" }).click();
    await expect(page).toHaveURL("/fr/ameriques/figures/shakira");
  });

  test("fiche d'un pays sur la carte : domaines variés et lien vers la liste", async ({ page }) => {
    await page.goto("/fr/ameriques?annee=2000&z=5&c=-73,4");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
    const box = (await map.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const panel = page.getByTestId("polity-panel");
    await expect(panel).toHaveAttribute("data-slug", "colombie");
    await expect(panel.getByTestId("panel-person")).toHaveCount(5);
    await expect(panel.getByTestId("panel-people")).toContainText("Shakira");
    await expect(panel.getByTestId("panel-people-all")).toHaveAttribute(
      "href",
      "/fr/ameriques/dynasties/colombie#figures",
    );
  });
});

test.describe("Personnalités modernes d'Europe et du monde musulman (ticket 93)", () => {
  for (const [path, domain, name] of [
    ["musulman/dynasties/maroc", "sport", "Hicham El Guerrouj"],
    ["musulman/dynasties/liban", "musique", "Fairuz"],
    ["europeen/dynasties/italie", "criminalite", "juge antimafia"],
    ["europeen/dynasties/cinquieme-republique-francaise", "sport", "Zidane"],
  ] as const) {
    test(`${path} : ${name}`, async ({ page }) => {
      await page.goto(`/fr/${path}`);
      const figures = page.getByTestId("dynasty-figures");
      await expect(figures.locator(`[data-domain=${domain}]`)).toContainText(name);
    });
  }
});
