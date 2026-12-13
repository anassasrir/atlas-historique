import { expect, test } from "@playwright/test";

test.describe("Recherche instantanée et référencement (étape 5)", () => {
  test("« يوسف » et « Youssef » mènent à la même page", async ({ page }) => {
    await page.goto("/fr");
    const input = page.getByTestId("search-input");
    await input.fill("يُوسُف بن تاشفين");
    await expect(page.getByTestId("search-result").first()).toContainText("Youssef ibn Tachfine");
    await input.fill("youssef ibn tach");
    await expect(page.getByTestId("search-result").first()).toContainText("Youssef ibn Tachfine");
    await input.press("Enter");
    await expect(page).toHaveURL(/\/fr\/musulman\/figures\/youssef-ibn-tachfine$/);
  });

  test("saisie lettre à lettre « rabat » : aucune erreur, Rabat trouvée (v0.4.0)", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/fr/musulman");
    const input = page.getByTestId("search-input");
    await input.pressSequentially("rabat", { delay: 80 });
    await expect(page.getByTestId("search-result").first()).toContainText("Rabat");
    expect(errors).toEqual([]);
  });

  test("clavier : flèches puis Entrée ; types affichés", async ({ page }) => {
    await page.goto("/fr/musulman/dynasties");
    const input = page.getByTestId("search-input");
    await input.fill("marrak");
    const results = page.getByTestId("search-results");
    await expect(results).toContainText("Ville");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await input.press("ArrowDown");
    await input.press("ArrowUp");
    await input.press("Enter");
    await expect(page).toHaveURL(/\/fr\/musulman\/places\/marrakech$/);
  });

  test("aucun résultat, puis Échap ferme la liste", async ({ page }) => {
    await page.goto("/en");
    const input = page.getByTestId("search-input");
    await input.fill("zzzzqq");
    await expect(page.getByTestId("search-results")).toContainText("No results");
    await input.press("Escape");
    await expect(page.getByTestId("search-results")).toHaveCount(0);
  });

  test("en arabe : nom arabe affiché", async ({ page }) => {
    await page.goto("/ar");
    await page.getByTestId("search-input").fill("Almoravid");
    await expect(page.getByTestId("search-result").first()).toContainText("المرابطية");
  });

  test("plan du site et robots", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    const xml = await sitemap.text();
    expect(xml).toContain("/fr/musulman/dynasties/almoravides</loc>");
    expect(xml).toContain('hreflang="ar"');
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap:");
  });
});
