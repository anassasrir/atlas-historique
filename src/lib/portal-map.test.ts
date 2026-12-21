import { describe, expect, it } from "vitest";
import { REGION_ENTRIES } from "@/atlases/config";
import {
  anchorStyle,
  boxStyle,
  clipStyle,
  corners,
  maskStyle,
  outlinePoints,
  stackOrder,
  type Frame,
} from "./portal-map";

const world: Frame = [-180, -60, 180, 60];
const region: Frame = [0, 0, 90, 30];

describe("carte du portail", () => {
  it("place une région en pourcentages du monde", () => {
    expect(boxStyle(region, world)).toEqual({
      left: "50%",
      top: "25%",
      width: "25%",
      height: "25%",
    });
  });

  it("cale le masque des terres sur le monde entier", () => {
    // 4 fois la région ; position CSS : part du décalage dans l'espace restant (1 - 1/4).
    expect(maskStyle(region, world)).toEqual({
      maskSize: "400% 400%",
      maskPosition: "66.7% 33.3%",
    });
  });

  it("ancre un élément par le coin demandé", () => {
    expect(anchorStyle({ at: [0, 30], corner: "top-right" }, world)).toEqual({
      right: "50%",
      top: "25%",
    });
    expect(anchorStyle({ at: [0, 0], corner: "bottom-left" }, region)).toEqual({
      left: "0%",
      bottom: "0%",
    });
  });

  it("met la plus petite région devant", () => {
    expect(stackOrder([region, world, [0, 0, 10, 10]])).toEqual([2, 1, 3]);
  });

  it("découpe une région selon son contour, le rectangle entier par défaut", () => {
    expect(outlinePoints(corners(region), region)).toEqual([
      [0, 0],
      [100, 0],
      [100, 100],
      [0, 100],
    ]);
    expect(
      clipStyle(
        outlinePoints(
          [
            [45, 30],
            [90, 0],
            [0, 0],
          ],
          region,
        ),
      ),
    ).toEqual({
      clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
    });
  });

  it("le contour de chaque région tient dans son rectangle", () => {
    for (const { portal } of REGION_ENTRIES)
      for (const [x, y] of outlinePoints(portal.outline ?? [], portal.frame!)) {
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(Math.max(x, y)).toBeLessThanOrEqual(100);
      }
  });
});
