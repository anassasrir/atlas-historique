import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  applyReligions,
  placeReligions,
  readReligionFamilies,
  readReligionOverrides,
  stateReligion,
} from "./religions";
import type { WbEntity } from "./wikidata/entities";

const claim = (id: string, rank: "normal" | "deprecated" = "normal") => ({
  rank,
  mainsnak: { snaktype: "value" as const, property: "P", datavalue: { type: "x", value: { id } } },
});
const entity = (p140: string[], p3075: string[] = []): WbEntity => ({
  id: "Q1",
  claims: { P140: p140.map((id) => claim(id)), P3075: p3075.map((id) => claim(id)) },
});

const families = readReligionFamilies(
  "religion_qid,family,label\nQ5043,christian,christianisme\nQ1841,christian,catholicisme\nQ432,muslim,islam\nQ9268,jewish,judaïsme\nQ748,buddhist,bouddhisme\nQ859563,neutral,État séculier\n",
);

describe("readReligionFamilies", () => {
  it("fichier du dépôt : familles connues", () => {
    const all = readReligionFamilies(readFileSync("data/curated/religions.csv", "utf8"));
    expect(all.get("Q5043")).toBe("christian");
    expect(all.get("Q9089")).toBe("hindu");
  });

  it("erreurs : identifiant, famille, doublon", () => {
    const head = "religion_qid,family,label\n";
    expect(() => readReligionFamilies(`${head}X1,christian,x\n`)).toThrow("identifiant");
    expect(() => readReligionFamilies(`${head}Q1,païen,x\n`)).toThrow("famille");
    expect(() => readReligionFamilies(`${head}Q1,christian,x\nQ1,jewish,y\n`)).toThrow("double");
  });
});

describe("stateReligion", () => {
  it("religion officielle d'abord, sinon religion", () => {
    expect(stateReligion(entity(["Q432"], ["Q1841"]), families)).toBe("christian");
    expect(stateReligion(entity(["Q748"]), families)).toBe("buddhist");
  });

  it("minorités citées : aucune religion (Hafsides chrétiens et juifs)", () => {
    expect(stateReligion(entity(["Q432", "Q5043", "Q9268"]), families)).toBeNull();
  });

  it("islam, religion inconnue ou rien : pas d'atlas religieux", () => {
    expect(stateReligion(entity(["Q432"]), families)).toBeNull();
    expect(stateReligion(entity(["Q999"]), families)).toBeNull();
    expect(stateReligion(entity([]), families)).toBeNull();
  });

  it("État séculier ignoré, rang déprécié écarté", () => {
    expect(stateReligion(entity(["Q5043", "Q859563"]), families)).toBe("christian");
    const deprecated: WbEntity = {
      id: "Q2",
      claims: { P140: [claim("Q5043"), claim("Q432", "deprecated")] },
    };
    expect(stateReligion(deprecated, families)).toBe("christian");
  });
});

describe("placeReligions", () => {
  it("religion du lieu de culte, sans l'islam", () => {
    expect(placeReligions(entity(["Q1841", "Q5043"]), families)).toEqual(["christian"]);
    expect(placeReligions(entity(["Q432"]), families)).toEqual([]);
  });
});

describe("readReligionOverrides", () => {
  const head = "slug,religion,action,from,note\n";
  it("fichier du dépôt : notes et années", () => {
    const all = readReligionOverrides(readFileSync("data/curated/polity-religions.csv", "utf8"));
    expect(all.find((o) => o.slug === "empire-romain")).toMatchObject({ from: 380 });
    expect(all.every((o) => o.note.length > 0)).toBe(true);
  });

  it("erreurs : religion, action, note, année", () => {
    expect(() => readReligionOverrides(`${head}a,islam,add,,n\n`)).toThrow("religion");
    expect(() => readReligionOverrides(`${head}a,christian,mix,,n\n`)).toThrow("action");
    expect(() => readReligionOverrides(`${head}a,christian,add,,\n`)).toThrow("note");
    expect(() => readReligionOverrides(`${head}a,christian,add,xx,n\n`)).toThrow("année");
    expect(() => readReligionOverrides(`${head}a,christian,remove,300,n\n`)).toThrow("année");
  });
});

describe("readReligionOverrides : fin", () => {
  const head = "slug,religion,action,from,to,note\n";
  it("début et fin, fin avant le début : erreur", () => {
    expect(readReligionOverrides(`${head}a,jewish,add,380,525,n\n`)[0]).toMatchObject({
      from: 380,
      to: 525,
    });
    expect(() => readReligionOverrides(`${head}a,jewish,add,525,380,n\n`)).toThrow("fin avant");
    expect(() => readReligionOverrides(`${head}a,jewish,remove,,525,n\n`)).toThrow("année");
  });

  it("fin reportée sur l'État", () => {
    const [himyar] = applyReligions(
      [{ slug: "himyar", wikidataId: "QH", spheres: ["asian"] }],
      new Map(),
      new Map(),
      readReligionOverrides(`${head}himyar,jewish,add,380,525,n\n`),
    );
    expect(himyar).toMatchObject({
      religionSince: { jewish: 380 },
      religionUntil: { jewish: 525 },
    });
  });
});

describe("applyReligions", () => {
  const polities = [
    { slug: "a", wikidataId: "QA", spheres: ["european"] },
    { slug: "b", wikidataId: "QB", spheres: ["asian"] },
    { slug: "c", wikidataId: "QC", spheres: ["european"] },
  ];
  const entities = new Map<string, WbEntity>([
    ["QA", entity(["Q5043"])],
    ["QB", entity(["Q432"])],
  ]);

  it("Wikidata, ajout daté, retrait", () => {
    const overrides = readReligionOverrides(
      "slug,religion,action,from,note\nb,buddhist,add,700,n\nc,christian,add,,n\na,christian,remove,,n\n",
    );
    const [a, b, c] = applyReligions(polities, entities, families, overrides);
    expect(a).toEqual(polities[0]);
    expect(b).toEqual({
      ...polities[1],
      spheres: ["asian", "buddhist"],
      religionSince: { buddhist: 700 },
    });
    expect(c?.spheres).toEqual(["european", "christian"]);
    expect(c).not.toHaveProperty("religionSince");
  });

  it("sans correction : Wikidata seul", () => {
    expect(applyReligions(polities, entities, families, [])[0]?.spheres).toEqual([
      "european",
      "christian",
    ]);
  });

  it("correction visant un État absent : erreur", () => {
    const overrides = readReligionOverrides("slug,religion,action,from,note\nz,christian,add,,n\n");
    expect(() => applyReligions(polities, entities, families, overrides)).toThrow("absent");
  });
});
