import { expect, test } from "@playwright/test";

test.describe("Rubrique « Culture » d'un pays (ticket 94)", () => {
  test.use({ viewport: { width: 1600, height: 900 } });

  test("Colombie : films, livres et musiques, avec un lien vers la fiche de l'auteur", async ({
    page,
  }) => {
    await page.goto("/fr/ameriques/dynasties/colombie");
    const culture = page.getByTestId("dynasty-culture");
    await expect(culture.locator("[data-kind=film]")).toContainText("L'Étreinte du serpent");
    await expect(culture.locator("[data-kind=musique]")).toContainText("Vallenato");
    const novel = culture.getByTestId("work-card").filter({ hasText: "Cent Ans de solitude" });
    await expect(novel).toContainText("(1967)");
    await novel.getByRole("link", { name: "Gabriel García Márquez" }).click();
    await expect(page).toHaveURL(/\/fr\/ameriques\/figures\/gabriel-garcia-marquez$/);
  });

  test("Italie : le prix explique le choix, l'image a son crédit", async ({ page }) => {
    await page.goto("/fr/europeen/dynasties/italie");
    const film = page.getByTestId("work-card").filter({ hasText: "La Dolce Vita" });
    await expect(film.getByTestId("work-criterion")).toHaveText("Palme d’or à Cannes");
    await expect(film.getByRole("link", { name: /^Image :/ })).toHaveAttribute(
      "href",
      /commons\.wikimedia\.org/,
    );
  });

  test("page arabe : titres en arabe", async ({ page }) => {
    await page.goto("/ar/musulman/dynasties/egypte");
    await expect(page.getByTestId("dynasty-culture")).toContainText("باب الحديد");
  });

  test("un empire ancien n'a pas de rubrique « Culture »", async ({ page }) => {
    await page.goto("/fr/ameriques/dynasties/empire-azteque");
    await expect(page.getByTestId("dynasty-title")).toBeVisible();
    await expect(page.getByTestId("dynasty-culture")).toHaveCount(0);
  });

  test("la fiche sur la carte mène à la rubrique", async ({ page }) => {
    await page.goto("/fr/ameriques?annee=2000&z=5&c=-73,4");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
    const box = (await map.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.getByTestId("panel-culture")).toHaveAttribute(
      "href",
      "/fr/ameriques/dynasties/colombie#culture",
    );
  });
});
