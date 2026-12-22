import { expect, test, type Page } from "@playwright/test";

const MAP_READY = 15_000;

/** Glisse une poignée de (dx, dy) pixels. */
async function dragBy(page: Page, testId: string, dx: number, dy: number) {
  const h = (await page.getByTestId(testId).boundingBox())!;
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2 + dx, h.y + h.height / 2 + dy, { steps: 8 });
  await page.mouse.up();
}

test.describe("Panneaux déplaçables (bureau)", () => {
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

  test("barre des calques et frise : déplacées, gardées, replacées", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1099");
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    const bar = page.getByTestId("map-layers");
    const barBefore = (await bar.boundingBox())!;
    await dragBy(page, "layers-drag", -200, 150);
    const barAfter = (await bar.boundingBox())!;
    expect(barBefore.x - barAfter.x).toBeGreaterThan(150);
    expect(barAfter.y - barBefore.y).toBeGreaterThan(100);

    const dock = page.getByTestId("timeline-dock");
    const dockBefore = (await dock.boundingBox())!;
    await dragBy(page, "timeline-drag", 80, -250);
    const dockAfter = (await dock.boundingBox())!;
    // Frise moins large que la carte (80 rem sur 1 600 px) : elle monte et glisse de côté.
    expect(dockBefore.y - dockAfter.y).toBeGreaterThan(200);
    expect(dockAfter.x - dockBefore.x).toBeGreaterThan(60);
    // La frise marche toujours à sa nouvelle place.
    await page.keyboard.press("Escape");
    await page.getByRole("slider").first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/annee=1100/);

    await page.reload();
    await expect(page.getByTestId("atlas-map")).toHaveAttribute("data-ready", "true", {
      timeout: MAP_READY,
    });
    expect(Math.abs((await bar.boundingBox())!.y - barAfter.y)).toBeLessThan(2);
    await page.getByTestId("layers-reset").click();
    await page.getByTestId("timeline-reset").click();
    expect(Math.abs((await bar.boundingBox())!.y - barBefore.y)).toBeLessThan(2);
    expect(Math.abs((await dock.boundingBox())!.y - dockBefore.y)).toBeLessThan(2);
    expect(Math.abs((await dock.boundingBox())!.x - dockBefore.x)).toBeLessThan(2);
  });

  test("fiche de dynastie : déplacée, gardée à la réouverture, replacée", async ({ page }) => {
    await page.goto("/fr/musulman?annee=1100&calques=&z=6&c=-7.5,31.6");
    const map = page.getByTestId("atlas-map");
    await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    const box = (await map.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const panel = page
      .locator("aside[data-testid]")
      .filter({ has: page.getByTestId("panel-drag") });
    await expect(panel).toBeVisible();
    const before = (await panel.boundingBox())!;
    await dragBy(page, "panel-drag", -500, 40);
    const after = (await panel.boundingBox())!;
    expect(before.x - after.x).toBeGreaterThan(400);

    await page.getByTestId("panel-close").click();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(panel).toBeVisible();
    expect(Math.abs((await panel.boundingBox())!.x - after.x)).toBeLessThan(2);
    await page.getByTestId("panel-reset").click();
    expect(Math.abs((await panel.boundingBox())!.x - before.x)).toBeLessThan(2);
  });
});
