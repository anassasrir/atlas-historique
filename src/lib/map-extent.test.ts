import { describe, expect, it } from "vitest";
import { ATLASES, findAtlas } from "@/atlases/config";
import {
  constrainView,
  extentEdge,
  inExtent,
  isRegional,
  minZoomFor,
  outsideExtent,
  type Extent,
} from "./map-extent";

const zooms = { min: 1.5, max: 9 };
const screen = { width: 1440, height: 800 };
const europe = findAtlas("europeen")!.extent;

describe("zone d'un atlas", () => {
  it("contient ses points, pas ceux du dehors", () => {
    expect(inExtent([2, 48], europe)).toBe(true);
    expect(inExtent([-74, 40], europe)).toBe(false);
    expect(inExtent([2, 0], europe)).toBe(false);
  });

  it("atlas mondial et atlas religieux : pas régionaux", () => {
    expect(ATLASES.filter((a) => !isRegional(a.extent)).map((a) => a.slug)).toEqual([
      "mondial",
      "chretien",
      "juif",
    ]);
  });

  it("recouvre le monde sauf la zone", () => {
    const [world, hole] = outsideExtent([0, 10, 20, 30]).geometry.coordinates;
    expect(world).toContainEqual([-180, -85.05]);
    expect(hole).toEqual([
      [0, 10],
      [20, 10],
      [20, 30],
      [0, 30],
      [0, 10],
    ]);
    expect(extentEdge([0, 10, 20, 30]).geometry.coordinates).toEqual(hole);
  });
});

describe("minZoomFor", () => {
  it("montre toute l'étendue, dans la dimension la plus contrainte", () => {
    // 90° de large sur 512 px : un quart du monde, donc zoom 2.
    expect(minZoomFor([-45, -1, 45, 1], { width: 512, height: 512 }, 0)).toBeCloseTo(2);
  });

  it("ne descend pas sous le plancher (téléphone, atlas mondial)", () => {
    expect(minZoomFor([-180, -60, 180, 80], { width: 400, height: 600 }, 1.5)).toBe(1.5);
  });
});

describe("constrainView", () => {
  it("arrête le zoom arrière à la zone et la recentre", () => {
    const view = constrainView({ lng: 12, lat: 48, zoom: 1.5 }, europe, screen, zooms);
    expect(view.zoom).toBeCloseTo(minZoomFor(europe, screen, zooms.min));
    expect(view.zoom).toBeGreaterThan(2.5);
  });

  it("ramène vers la zone un glissement trop lointain", () => {
    const view = constrainView({ lng: -100, lat: 0, zoom: 6 }, europe, screen, zooms);
    expect(view.lng).toBeGreaterThan(europe[0]);
    expect(view.lat).toBeGreaterThan(europe[1]);
  });

  it("laisse intacte une vue intérieure et borne le zoom avant", () => {
    const view = constrainView({ lng: 10, lat: 50, zoom: 12 }, europe, screen, zooms);
    expect(view.lng).toBeCloseTo(10);
    expect(view.lat).toBeCloseTo(50);
    expect(view.zoom).toBe(9);
  });

  it("garde à l'écran une zone plus petite que la fenêtre", () => {
    const small: Extent = [0, 0, 1, 1];
    const view = constrainView({ lng: 170, lat: 0, zoom: 2 }, small, screen, { min: 0, max: 2 });
    // Bord gauche de l'écran sur le bord ouest de la zone : 720 px à 2 048 px le tour du monde.
    expect(view.lng).toBeCloseTo((720 / 2048) * 360);
  });

  it("garde une longitude lisible dans l'adresse", () => {
    const { extent } = findAtlas("ameriques")!;
    const view = constrainView({ lng: -300, lat: 10, zoom: 1.5 }, extent, screen, zooms);
    expect(view.lng).toBe(-180);
  });

  it("n'altère la vue d'ouverture d'aucun atlas ouvert, du portable au grand écran", () => {
    for (const { slug, view, extent } of ATLASES.filter((a) => a.status === "active"))
      for (const size of [
        { width: 1280, height: 620 },
        { width: 1600, height: 800 },
        { width: 1920, height: 980 },
      ]) {
        const [lng, lat] = view.center;
        const got = constrainView({ lng, lat, zoom: view.zoom }, extent, size, zooms);
        expect(got.zoom, slug).toBeCloseTo(view.zoom);
        expect(got.lng, slug).toBeCloseTo(lng, 0);
        expect(got.lat, slug).toBeCloseTo(lat, 0);
      }
  });
});
