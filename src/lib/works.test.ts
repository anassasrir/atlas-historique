import { describe, expect, it } from "vitest";
import { criterionOf, worksByKind, type Work } from "./works";

const work = (over: Partial<Work>): Work => ({
  id: "Q1",
  kind: "film",
  name: "Film",
  authors: [],
  languages: 3,
  ...over,
});

describe("criterionOf", () => {
  it("préfère le prix, puis l'UNESCO, puis le nombre de Wikipédias", () => {
    expect(criterionOf(work({ prize: "palme-dor", unesco: true, languages: 40 }))).toEqual({
      key: "prize",
      prize: "palme-dor",
    });
    expect(criterionOf(work({ unesco: true, languages: 40 }))).toEqual({ key: "unesco" });
    expect(criterionOf(work({ languages: 40 }))).toEqual({ key: "languages" });
  });

  it("ne dit rien d'une œuvre peu présente sur Wikipédia", () => {
    expect(criterionOf(work({ languages: 9 }))).toBeNull();
  });
});

describe("worksByKind", () => {
  it("groupe dans l'ordre films, livres, musiques et omet les types vides", () => {
    const works = [work({ id: "a", kind: "musique" }), work({ id: "b" }), work({ id: "c" })];
    expect(worksByKind(works).map(([kind, list]) => [kind, list.map((w) => w.id)])).toEqual([
      ["film", ["b", "c"]],
      ["musique", ["a"]],
    ]);
  });
});
