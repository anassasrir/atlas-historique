import { expect, test } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

test.describe("Périodes par atlas (ticket 89)", () => {
  test("année hors période : bandeau et année la plus proche", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/musulman?annee=400");
    const notice = page.getByTestId("period-notice");
    await expect(notice).toContainText("400");
    await expect(notice).toContainText("610");
    await notice.getByRole("button", { name: "Fermer" }).click();
    await expect(notice).toBeHidden();
  });

  test("année dans la période : aucun bandeau", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1000");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    await expect(page.getByTestId("period-notice")).toHaveCount(0);
  });

  test("changer d'atlas garde l'année", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto("/fr/asiatique?annee=1000");
    const switcher = page.getByTestId("atlas-switcher");
    await switcher.locator("summary").click();
    const link = switcher.getByRole("link", { name: /musulman/i });
    await expect(link).toHaveAttribute("href", "/fr/musulman?annee=1000");
    await expect(switcher.getByRole("link", { name: /asiatique/i })).toHaveCount(0);
  });
});
