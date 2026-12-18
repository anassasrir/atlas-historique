import { describe, expect, it } from "vitest";
import { ATLASES, type Atlas } from "../../../src/atlases/config";
import { etlAtlases, inAtlas, pipelineMinYear } from "./atlases";

describe("atlas du pipeline", () => {
  it("atlas construits : ceux qui ne sont pas « bientôt disponibles »", () => {
    const built = etlAtlases().map((a) => a.atlas.slug);
    expect(built).toEqual(ATLASES.filter((a) => a.status !== "coming_soon").map((a) => a.slug));
    expect(built).toContain("musulman");
  });

  it("atlas sans réglages du pipeline : erreur", () => {
    const fake = { slug: "inconnu", status: "active" } as unknown as Atlas;
    expect(() => etlAtlases([fake])).toThrow("réglages");
  });

  it("première année : la plus ancienne des atlas construits", () => {
    const at = (minYear: number) => ({ atlas: { minYear } }) as never;
    expect(pipelineMinYear([at(610), at(476)])).toBe(476);
    expect(() => pipelineMinYear([])).toThrow("Aucun");
  });

  it("sphères : une commune suffit ; atlas mondial (sans sphère) : tout", () => {
    const eu = { spheres: ["european"] } as unknown as Atlas;
    expect(inAtlas(["muslim", "european"], eu)).toBe(true);
    expect(inAtlas(["muslim"], eu)).toBe(false);
    expect(inAtlas([], eu)).toBe(false);
    expect(inAtlas(["asian"], { spheres: [] } as unknown as Atlas)).toBe(true);
  });
});
