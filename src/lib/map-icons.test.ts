import { describe, expect, it } from "vitest";
import { ICON_PIXEL_RATIO, ICON_SIZE, MAP_ICONS, iconUrl } from "./map-icons";

describe("icônes des calques", () => {
  it("médaillons SVG dessinés au double de leur taille d'affichage, disque sombre", () => {
    const px = ICON_SIZE * ICON_PIXEL_RATIO;
    for (const svg of Object.values(MAP_ICONS)) {
      expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      expect(svg).toContain(`width="${px}" height="${px}"`);
      expect(svg).toContain("#1b1c18");
    }
    expect(Object.keys(MAP_ICONS)).toEqual([
      "icon-battle",
      "icon-siege",
      "icon-naval",
      "icon-monument",
      "icon-figure",
      "icon-city",
    ]);
  });

  it("adresse data: utilisable par une image", () => {
    const url = iconUrl("icon-battle");
    expect(url.startsWith("data:image/svg+xml;charset=utf-8,%3Csvg")).toBe(true);
    expect(decodeURIComponent(url.split(",")[1]!)).toBe(MAP_ICONS["icon-battle"]);
  });
});
