import { describe, expect, it } from "vitest";
import type { FigureRecord } from "./map-layers";
import { portraitsOf } from "./portraits";

const figure = (id: string, d: string, r: number): FigureRecord => ({
  id,
  at: [0, 0],
  n: id.toUpperCase(),
  from: 1500,
  to: 1550,
  life: [1500, null],
  d,
  r,
});
const image = (kind: string): [string, string, string, string, string] => [
  "s",
  "a",
  "l",
  "p",
  kind,
];

describe("portraitsOf", () => {
  const figures = [
    figure("a", "inca", 5),
    figure("b", "inca", 9),
    figure("c", "maya", 9),
    figure("d", "inca", 7),
    figure("e", "inca", 8),
  ];
  const images = {
    a: image("portrait"),
    b: image("portrait"),
    c: image("portrait"),
    d: image("calligraphie"),
  };

  it("garde les portraits de l'État, les plus connus d'abord", () => {
    const list = portraitsOf("inca", figures, images, "/fr/ameriques");
    expect(list.map((p) => p.id)).toEqual(["b", "a"]);
    expect(list[0]).toMatchObject({
      name: "B",
      life: [1500, null],
      href: "/fr/ameriques/figures/b",
    });
  });

  it("borne la galerie", () => {
    expect(portraitsOf("inca", figures, images, "", 1)).toHaveLength(1);
  });
});
