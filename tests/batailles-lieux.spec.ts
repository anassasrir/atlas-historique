import { expect, test } from "@playwright/test";

test.describe("Pages des batailles et des lieux (étape 4c)", () => {
  test("Sagrajas : année en double calendrier, belligérants, territoire, carte", async ({
    page,
  }) => {
    await page.goto("/fr/musulman/battles/bataille-de-sagrajas");
    await expect(page.getByTestId("battle-title")).toHaveText("Bataille de Sagrajas");
    await expect(page.getByTestId("battle-year")).toContainText("1086 / 478");
    await expect(page.getByTestId("battle-facts")).toContainText("Almoravides");
    await expect(page.getByTestId("battle-ruler").getByRole("link")).toBeVisible();
    await page.getByTestId("battle-locate").click();
    await expect(page).toHaveURL(/\/fr\/musulman\?annee=1086&z=7&c=-6\.901,38\.923$/);
  });

  test("Marrakech : capitale, succession des pouvoirs, alentours", async ({ page }) => {
    await page.goto("/fr/musulman/places/marrakech");
    await expect(page.getByTestId("place-title")).toHaveText("Marrakech");
    await expect(page.getByTestId("place-capital")).toContainText("Almoravides");
    await expect(page.getByTestId("place-capital")).toContainText("califat almohade");
    const holders = page.getByTestId("place-holders");
    await expect(holders).toContainText("Almoravides");
    await expect(holders).toContainText("Mérinides");
    await holders.getByRole("link", { name: "califat almohade" }).first().click();
    await expect(page).toHaveURL(/\/fr\/musulman\/dynasties\/almohades$/);
  });

  test("la page d'une dynastie mène aux batailles et aux capitales", async ({ page }) => {
    await page.goto("/fr/musulman/dynasties/almoravides");
    await page
      .getByTestId("dynasty-battles")
      .getByRole("link", { name: /Sagrajas/ })
      .click();
    await expect(page).toHaveURL(/\/fr\/musulman\/battles\/bataille-de-sagrajas$/);
    await page.goto("/fr/musulman/dynasties/almoravides");
    await page.getByTestId("dynasty-identity").getByRole("link", { name: "Marrakech" }).click();
    await expect(page).toHaveURL(/\/fr\/musulman\/places\/marrakech$/);
  });

  test("listes des batailles et des villes", async ({ page }) => {
    await page.goto("/fr/musulman/battles");
    await expect(
      page.getByTestId("battle-link").filter({ hasText: "Bataille de Sagrajas" }),
    ).toBeVisible();
    await page.goto("/fr/musulman/places");
    await page.getByTestId("place-link").filter({ hasText: "Marrakech" }).click();
    await expect(page).toHaveURL(/\/fr\/musulman\/places\/marrakech$/);
  });

  test("en arabe, de droite à gauche ; identifiant inconnu : 404", async ({ page }) => {
    await page.goto("/ar/musulman/places/marrakech");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    const response = await page.goto("/fr/musulman/battles/inconnue");
    expect(response?.status()).toBe(404);
  });
});
