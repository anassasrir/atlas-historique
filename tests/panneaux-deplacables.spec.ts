import { expect, test } from "@playwright/test";

const MAP_READY = 15_000;

test.describe("Légende déplaçable (bureau)", () => {
  test.use({ viewport: { width: 1600, height: 900 } });

  test("glisser la poignée déplace la légende, gardée après rechargement, puis replacée", async ({
    page,
  }) => {
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const panel = page.getByTestId("legend-panel");
    const before = (await panel.boundingBox())!;
    const handle = page.getByTestId("legend-drag");
    const h = (await handle.boundingBox())!;
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + 300, h.y + 120, { steps: 8 });
    await page.mouse.up();
    const after = (await panel.boundingBox())!;
    expect(after.x - before.x).toBeGreaterThan(250);
    expect(after.y - before.y).toBeGreaterThan(90);

    await page.reload();
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const reloaded = (await panel.boundingBox())!;
    expect(Math.abs(reloaded.x - after.x)).toBeLessThan(2);

    await page.getByTestId("legend-reset").click();
    const reset = (await panel.boundingBox())!;
    expect(Math.abs(reset.x - before.x)).toBeLessThan(2);
    await expect(page.getByTestId("legend-reset")).toHaveCount(0);
  });

  test("au clavier : les flèches déplacent la légende sans changer d'année", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const panel = page.getByTestId("legend-panel");
    const before = (await panel.boundingBox())!;
    await page.getByTestId("legend-drag").focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Shift+ArrowDown");
    const after = (await panel.boundingBox())!;
    expect(Math.round(after.x - before.x)).toBe(16);
    expect(Math.round(after.y - before.y)).toBe(64);
    await expect(page).toHaveURL(/annee=1099/);
  });

  test("jamais hors de la carte", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const handle = page.getByTestId("legend-drag");
    const h = (await handle.boundingBox())!;
    await page.mouse.move(h.x + 5, h.y + 5);
    await page.mouse.down();
    await page.mouse.move(h.x + 5000, h.y + 5000, { steps: 4 });
    await page.mouse.up();
    const map = (await page.getByTestId("atlas-map").boundingBox())!;
    const panel = (await page.getByTestId("legend-panel").boundingBox())!;
    expect(panel.x + panel.width).toBeLessThanOrEqual(map.x + map.width);
    expect(panel.y + panel.height).toBeLessThanOrEqual(map.y + map.height);
  });
});
