import { expect, test, type Locator } from "@playwright/test";

/** Vérifie que l'image est réellement chargée depuis Wikimedia Commons (vignette valide). */
async function expectLoaded(img: Locator) {
  await img.scrollIntoViewIfNeeded();
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth), {
      timeout: 15_000,
    })
    .toBeGreaterThan(0);
}

test.describe("Illustrations des pages d'entités", () => {
  test("Ibn Khaldoun : portrait chargé, texte alternatif et crédit Commons", async ({ page }) => {
    await page.goto("/fr/musulman/figures/ibn-khaldoun");
    const figure = page.getByTestId("entity-image");
    await expect(figure).toHaveAttribute("data-kind", "portrait");
    const img = figure.getByRole("img");
    await expect(img).toHaveAttribute("alt", /Ibn Khaldoun/);
    await expectLoaded(img);
    await expect(figure.getByRole("link")).toHaveAttribute(
      "href",
      /^https:\/\/commons\.wikimedia\.org\//,
    );
  });

  test("Mahomet : jamais de portrait, bandeau orné à la place (décision 0005)", async ({
    page,
  }) => {
    await page.goto("/fr/musulman/figures/mahomet");
    await expect(page.getByTestId("entity-image-placeholder")).toBeVisible();
    await expect(page.getByTestId("entity-image")).toHaveCount(0);
  });

  test("Marrakech : photo en bandeau et vignettes des monuments", async ({ page }) => {
    await page.goto("/fr/musulman/places/marrakech");
    const figure = page.getByTestId("entity-image");
    await expect(figure).toHaveAttribute("data-kind", "photo");
    await expectLoaded(figure.getByRole("img"));
    const thumb = page.getByTestId("monument-thumb").first();
    await expect(thumb).toBeVisible();
    await expectLoaded(thumb);
  });

  test("Hattin : illustration de la bataille", async ({ page }) => {
    await page.goto("/fr/musulman/battles/bataille-de-hattin");
    const figure = page.getByTestId("entity-image");
    await expect(figure).toHaveAttribute("data-kind", "illustration");
    await expectLoaded(figure.getByRole("img"));
  });

  test("arabe : le texte alternatif est traduit", async ({ page }) => {
    await page.goto("/ar/musulman/figures/ibn-khaldoun");
    await expect(page.getByTestId("entity-image").getByRole("img")).toHaveAttribute("alt", /[؀-ۿ]/);
  });
});
