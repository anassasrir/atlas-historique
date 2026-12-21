import { expect, test } from "@playwright/test";

test.describe("Pages des dynasties (étape 4a)", () => {
  test("Almoravides : identité, souverains, batailles, étendue, contemporaines", async ({
    page,
  }) => {
    await page.goto("/fr/musulman/dynasties/almoravides");
    await expect(page.getByTestId("dynasty-title")).toContainText("Almoravides");
    await expect(page.getByTestId("dynasty-identity")).not.toContainText(/\p{Script=Arabic}/u);
    await expect(page.getByTestId("dynasty-period")).toContainText("1040");
    await expect(page.getByTestId("dynasty-intro")).toContainText("berbère");
    await expect(page.getByTestId("dynasty-rulers")).toContainText("Youssef ibn Tachfine");
    await expect(page.getByTestId("dynasty-battles")).toContainText("Sagrajas");
    await expect(page.getByTestId("dynasty-minimap").locator("svg path").first()).toBeVisible();
    await expect(page.getByTestId("dynasty-contemporaries")).toContainText("abbasside");
    await expect(page.getByTestId("dynasty-sources")).toContainText("Wikipédia");
  });

  test("« Situer sur la carte » ouvre la carte à l'apogée", async ({ page }) => {
    await page.goto("/fr/musulman/dynasties/almoravides");
    await page.getByTestId("dynasty-locate").click();
    await expect(page).toHaveURL(/\/fr\/musulman\?annee=1\d{3}&z=\d&c=/);
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: 15_000,
    });
  });

  test("liste par siècle, puis page d'une dynastie", async ({ page }) => {
    await page.goto("/fr/musulman/dynasties");
    await expect(
      page.getByRole("heading", { level: 2, name: "XIe siècle", exact: true }),
    ).toBeVisible();
    await page.getByTestId("dynasty-link").filter({ hasText: "Almoravides" }).click();
    await expect(page).toHaveURL(/\/fr\/musulman\/dynasties\/almoravides$/);
  });

  test("en arabe : de droite à gauche, nom arabe en titre", async ({ page }) => {
    await page.goto("/ar/musulman/dynasties/almoravides");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByTestId("dynasty-title")).toContainText("الدولة المرابطية");
  });

  test("la fiche de la carte mène à la page complète", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/musulman?annee=1100&calques=&z=6&c=-7.5,31.6");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    const box = (await map.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.getByTestId("panel-full-page").click();
    await expect(page).toHaveURL(/\/fr\/musulman\/dynasties\/almoravides$/);
  });

  test("slug inconnu : 404", async ({ page }) => {
    const response = await page.goto("/fr/musulman/dynasties/inconnue");
    expect(response?.status()).toBe(404);
  });
});
