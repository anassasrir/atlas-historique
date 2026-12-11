import { describe, expect, it } from "vitest";
import {
  BATTLE_YEARS,
  battleFilter,
  battleOpacity,
  capitalOf,
  layersGeoJson,
  layersParam,
  mergeSpans,
  monumentFilter,
  parseLayers,
  spanFilter,
  type LayersData,
} from "./map-layers";

describe("calques dans l'adresse", () => {
  it("sans paramètre, tous les calques", () => {
    expect(parseLayers(undefined)).toEqual(["cities", "monuments", "routes", "naval", "battles"]);
    expect(parseLayers(null)).toHaveLength(5);
  });

  it("lit les clés françaises dans l'ordre des boutons, ignore les inconnues", () => {
    expect(parseLayers("batailles,inconnu,villes")).toEqual(["cities", "battles"]);
    expect(parseLayers("")).toEqual([]);
  });

  it("écrit la liste, ou rien quand tous sont actifs", () => {
    expect(layersParam(["battles", "cities"])).toBe("villes,batailles");
    expect(layersParam([])).toBe("");
    expect(layersParam(["battles", "naval", "routes", "monuments", "cities"])).toBeNull();
  });
});

describe("filtres par année", () => {
  it("batailles de la décennie, navales à part", () => {
    expect(battleFilter(1099, false)).toEqual([
      "all",
      ["<=", ["get", "y"], 1099],
      [">", ["get", "y"], 1099 - BATTLE_YEARS],
      ["!=", ["get", "k"], "n"],
    ]);
    expect(battleFilter(1099, true)[3]).toEqual(["==", ["get", "k"], "n"]);
  });

  it("opacité décroissante avec l'âge de la bataille", () => {
    expect(battleOpacity(1099)).toEqual([
      "interpolate",
      ["linear"],
      ["-", 1099, ["get", "y"]],
      0,
      1,
      BATTLE_YEARS - 1,
      0.4,
    ]);
  });

  it("monuments construits, capitales et routes en place", () => {
    expect(monumentFilter(1099)).toEqual(["<=", ["get", "y"], 1099]);
    expect(spanFilter(1099)).toEqual([
      "all",
      ["<=", ["get", "from"], 1099],
      [">=", ["get", "to"], 1099],
    ]);
  });
});

describe("mergeSpans", () => {
  it("fusionne les périodes qui se chevauchent ou se touchent", () => {
    expect(
      mergeSpans([
        [1121, 1269],
        [1070, 1147],
        [1270, 1300],
        [1631, 2026],
      ]),
    ).toEqual([
      [1070, 1300],
      [1631, 2026],
    ]);
  });
});

const data: LayersData = {
  battles: [{ id: "hattin", k: "b", y: 1187, at: [35.46, 32.8], n: "Hattin" }],
  cities: [
    {
      id: "marrakech",
      at: [-7.98, 31.63],
      n: "Marrakech",
      c: [
        ["almoravides", 1070, 1147],
        ["almohades", 1121, 1269],
        ["alaouites", 1631, 2026],
      ],
    },
  ],
  monuments: [{ id: "koutoubia", at: [-7.99, 31.62], n: "Koutoubia", k: "mosquee", y: 1147 }],
  routes: [
    {
      id: "r",
      kind: "maritime",
      from: 750,
      to: 1500,
      n: "Route",
      path: [
        [0, 0],
        [1, 1],
      ],
      stops: [],
      src: [],
    },
  ],
};

describe("layersGeoJson", () => {
  const geo = layersGeoJson(data);

  it("points et lignes, propriétés réduites aux filtres", () => {
    expect(geo.battles.features).toEqual([
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: [35.46, 32.8] },
        properties: { id: "hattin", k: "b", y: 1187 },
      },
    ]);
    expect(geo.monuments.features[0]).toMatchObject({ properties: { id: "koutoubia", y: 1147 } });
    expect(geo.routes.features[0]).toMatchObject({
      geometry: { type: "LineString" },
      properties: { id: "r", kind: "maritime", from: 750, to: 1500 },
    });
  });

  it("une ville : un point par période de capitale fusionnée", () => {
    expect(geo.cities.features.map((f) => (f as { properties: unknown }).properties)).toEqual([
      { id: "marrakech", from: 1070, to: 1269 },
      { id: "marrakech", from: 1631, to: 2026 },
    ]);
  });
});

describe("capitalOf", () => {
  it("dynasties dont la ville est la capitale l'année choisie", () => {
    expect(capitalOf(data.cities[0]!, 1130)).toEqual(["almoravides", "almohades"]);
    expect(capitalOf(data.cities[0]!, 1400)).toEqual([]);
  });
});
