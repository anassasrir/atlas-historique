import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Chargement de la carte (MapLibre et données) : plus long quand les tests tournent en parallèle. */
const MAP_READY = 15_000;

const PAGES = [
  "/fr/musulman?annee=1099",
  "/ar/musulman?annee=1099",
  "/fr",
  "/fr/sources",
  "/fr/musulman/dynasties",
  "/fr/musulman/dynasties/almoravides",
  "/ar/musulman/dynasties/abbassides",
  "/fr/musulman/figures",
  "/fr/musulman/figures/ibn-khaldoun",
  "/fr/musulman/battles/bataille-de-sagrajas",
  "/fr/musulman/battles/bataille-de-hattin",
  "/fr/musulman/figures/mahomet",
  "/fr/musulman/places/marrakech",
  "/ar/musulman/places",
  "/fr/europeen?annee=1400",
  "/ar/europeen?annee=2020",
  "/fr/europeen/dynasties/royaume-de-france",
  "/ar/europeen/dynasties/duche-de-baviere",
  "/fr/europeen/figures/charlemagne",
  "/fr/ameriques?annee=1500",
  "/fr/ameriques/dynasties/lakotas",
];

for (const path of PAGES) {
  test(`aucune violation grave d'accessibilité : ${path}`, async ({ page }) => {
    await page.goto(path);
    const map = page.getByTestId("atlas-map");
    if (path.includes("?annee="))
      await expect(map).toHaveAttribute("data-ready", "true", { timeout: MAP_READY });
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(
      serious.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
    ).toEqual([]);
  });
}
