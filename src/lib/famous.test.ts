import { describe, expect, it } from "vitest";
import { aliveIn, famousByDomain, isFamous, yearFor } from "./famous";
import type { FigureRecord } from "./map-layers";

const fig = (id: string, from: number, to: number, f?: FigureRecord["f"]): FigureRecord => ({
  id,
  at: [0, 0],
  n: id,
  from,
  to,
  life: [from, to],
  r: 1,
  ...(f ? { f } : {}),
});

describe("personnages célèbres", () => {
  const ibnKhaldoun = fig("Ibn Khaldoun", 1332, 1406, "histoire");
  const ibnBattuta = fig("Ibn Battuta", 1304, 1369, "voyage");
  const tabari = fig("Tabari", 839, 923, "histoire");
  const maqrizi = fig("Maqrizi", 1364, 1442, "histoire");
  const other = fig("Autre", 1300, 1400);

  it("reconnaît un personnage célèbre et sa présence dans l'année", () => {
    expect(isFamous(ibnKhaldoun)).toBe(true);
    expect(isFamous(other)).toBe(false);
    expect(aliveIn(ibnKhaldoun, 1340)).toBe(true);
    expect(aliveIn(ibnKhaldoun, 1407)).toBe(false);
  });

  it("situe à l'année choisie s'il vit alors, sinon au milieu de sa vie", () => {
    expect(yearFor(ibnKhaldoun, 1340)).toBe(1340);
    expect(yearFor(tabari, 1340)).toBe(881);
  });

  it("groupe par domaine dans l'ordre fixé, par naissance, filtre les vivants", () => {
    const all = [maqrizi, other, ibnBattuta, tabari, ibnKhaldoun];
    expect(famousByDomain(all).map(([d, l]) => [d, l.map((f) => f.id)])).toEqual([
      ["histoire", ["Tabari", "Ibn Khaldoun", "Maqrizi"]],
      ["voyage", ["Ibn Battuta"]],
    ]);
    expect(famousByDomain(all, 1340).map(([d, l]) => [d, l.map((f) => f.id)])).toEqual([
      ["histoire", ["Ibn Khaldoun"]],
      ["voyage", ["Ibn Battuta"]],
    ]);
    // Même naissance : ordre alphabétique.
    const twins = [fig("B", 900, 950, "arts"), fig("A", 900, 960, "arts")];
    expect(famousByDomain(twins)[0]![1].map((f) => f.id)).toEqual(["A", "B"]);
  });
});
