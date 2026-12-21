import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { createPglite } from "../../../src/db/pglite";
import {
  computeZones,
  extent,
  periods,
  seatDistance,
  seatExtent,
  type Area,
  type ZoneSeat,
} from "./zones";

const square = (x0: number, y0: number, x1: number, y1: number): Area => ({
  type: "Polygon",
  coordinates: [
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
      [x0, y0],
    ],
  ],
});

const seat = (slug: string, lon: number, from: number, to: number, radiusKm = 100): ZoneSeat => ({
  slug,
  lon,
  lat: 0,
  from,
  to,
  radiusKm,
});

describe("géométrie simple", () => {
  it("emprise d'une forme et du cercle d'un siège", () => {
    expect(extent(square(1, 2, 3, 4))).toEqual([1, 2, 3, 4]);
    const [w, s, e, n] = seatExtent(seat("a", 10, 0, 1, 111));
    expect([w, s, e, n].map((v) => Math.round(v))).toEqual([9, -1, 11, 1]);
  });

  it("distance entre sièges : la longitude compte moitié moins à 60° de latitude", () => {
    const at = (lon: number, lat: number) => ({ ...seat("a", lon, 0, 1), lat });
    expect(seatDistance(at(0, 0), at(2, 0))).toBeCloseTo(222, 0);
    expect(seatDistance(at(0, 60), at(2, 60))).toBeCloseTo(111, 0);
  });

  it("périodes : coupées aux débuts et lendemains de fin des formes et sièges voisins", () => {
    expect(periods(seat("a", 0, 1000, 1100), [], [])).toEqual([[1000, 1100]]);
    expect(
      periods(seat("a", 0, 1000, 1100), [{ from: 900, to: 1049 }], [seat("b", 1, 1080, 1200)]),
    ).toEqual([
      [1000, 1049],
      [1050, 1079],
      [1080, 1100],
    ]);
  });
});

describe("computeZones (PostGIS)", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await createPglite();
  }, 60_000);
  afterAll(async () => {
    await db.close();
  });

  it("cercle sur les terres, partagé à mi-chemin, sans les formes connues, réuni par dynastie", async () => {
    const land = [square(-5, -5, 5, 5)];
    const zones = await computeZones(
      db,
      [seat("a", -1, 1000, 1100), seat("a", -1.5, 1000, 1100), seat("b", 0.5, 1000, 1049)],
      // Forme connue à l'ouest à partir de 1050 : la zone de « a » y recule.
      [{ from: 1050, to: 1200, geometry: square(-5, -5, -1.5, 5) }],
      land,
    );
    const a = zones.filter((z) => z.slug === "a");
    expect(a.map((z) => [z.from, z.to])).toEqual([
      [1000, 1049],
      [1050, 1100],
    ]);
    // Avant 1050, « b » est à 1,5° : « a » s'arrête à mi-chemin (longitude -0,25).
    expect(extent(a[0]!.geometry)[2]).toBeCloseTo(-0.25, 1);
    // Après 1049, plus de voisin : le cercle complet (100 km ≈ 0,9°) vers l'est…
    expect(extent(a[1]!.geometry)[2]).toBeGreaterThan(-0.2);
    // … mais coupé par la forme connue à l'ouest, avec 2 km de marge.
    expect(extent(a[1]!.geometry)[0]).toBeGreaterThan(-1.5);
    expect(zones.find((z) => z.slug === "b")).toMatchObject({ from: 1000, to: 1049 });
  });

  it("zone gardée entière sur une forme seulement revendiquée (overClaims)", async () => {
    const claimed = [{ from: 1000, to: 1100, geometry: square(-5, -5, 5, 5) }];
    const land = [square(-5, -5, 5, 5)];
    const base = seat("a", 0, 1000, 1100);
    expect(await computeZones(db, [base], claimed, land)).toEqual([]);
    const [zone] = await computeZones(db, [{ ...base, overClaims: true }], claimed, land);
    expect(zone).toMatchObject({ slug: "a", from: 1000, to: 1100 });
    expect(extent(zone!.geometry)[2]).toBeCloseTo(0.9, 1);
  });

  it("trou entre deux sièges, formes sans effet ignorées ou fusionnées", async () => {
    const zones = await computeZones(
      db,
      [seat("a", 0, 1000, 1010), seat("a", 0, 1020, 1030)],
      [
        // Hors période : ignorée.
        { from: 500, to: 600, geometry: square(-1, -1, 1, 1) },
        // Dans l'emprise du cercle mais pas dedans (coin) : la forme ne change rien,
        // les deux périodes qu'elle crée sont réunies.
        { from: 1005, to: 1100, geometry: square(0.85, 0.85, 1, 1) },
      ],
      [square(-5, -5, 5, 5)],
    );
    expect(zones.map((z) => [z.from, z.to])).toEqual([
      [1000, 1010],
      [1020, 1030],
    ]);
  });

  it("siège en mer ou loin des terres : pas de zone", async () => {
    expect(await computeZones(db, [seat("a", 20, 1000, 1100)], [], [square(-5, -5, 5, 5)])).toEqual(
      [],
    );
  });
});
