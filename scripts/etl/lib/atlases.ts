/**
 * Atlas construits par le pipeline : ceux de `src/atlases/config.ts` qui ne sont pas « bientôt
 * disponibles ». Une seule base (registre `polities.csv`, graphe, territoires) ; chaque atlas en
 * publie sa part dans `public/atlas/<slug>/`, choisie par les sphères (plan 2026-12-18).
 */
import { ATLASES, type Atlas, type Sphere } from "../../../src/atlases/config";

export type Box = readonly [number, number, number, number];

export interface EtlAtlas {
  atlas: Atlas;
  /** Découpe des voisins (ouest, sud, est, nord) : les empires coloniaux y sont coupés. */
  clip: Box;
  /**
   * Territoires découpés à `clip` eux aussi : un atlas régional n'a pas à charger les empires
   * coloniaux du monde entier. L'atlas musulman garde ses formes entières.
   */
  clipTerritories: boolean;
  /** Zone de l'audit des vides (ouest, sud, est, nord). */
  gapArea: Box;
  /** Rapport de l'audit des vides. */
  gapsReport: string;
  /**
   * Parties de `clip` hors de l'atlas, pour les batailles, monuments et personnages : un
   * rectangle autour de l'Afrique contient aussi le Levant et la Grèce (plan 2026-12-22).
   */
  outside?: readonly Box[];
  /**
   * Décimales des coordonnées des territoires (3 par défaut, une centaine de mètres) : l'atlas
   * mondial s'en tient au centième, vu de loin (ticket 110).
   */
  precision?: number;
}

/** Lieu dans le cadre d'un atlas : dans `clip` et hors des rectangles `outside`. */
export function inRegion(
  [x, y]: readonly number[],
  clip: Box,
  outside: readonly Box[] = [],
): boolean {
  const inBox = ([west, south, east, north]: Box) =>
    x! >= west && x! <= east && y! >= south && y! <= north;
  return inBox(clip) && !outside.some(inBox);
}

/** Réglages du pipeline propres à chaque atlas construit. */
const SETTINGS: Readonly<Record<string, Omit<EtlAtlas, "atlas">>> = {
  mondial: {
    clip: [-180, -60, 180, 84],
    clipTerritories: false,
    // Terres habitées, Antarctique et Grand Nord exclus.
    gapArea: [-170, -56, 180, 72],
    gapsReport: "docs/a-verifier/vides-carte-mondial.md",
    precision: 2,
  },
  musulman: {
    clip: [-30, -40, 150, 65],
    clipTerritories: false,
    // Du Sénégal à l'Indonésie, du Sahel aux steppes.
    gapArea: [-20, -12, 130, 56],
    gapsReport: "docs/a-verifier/vides-carte.md",
  },
  europeen: {
    clip: [-35, 20, 75, 78],
    clipTerritories: true,
    // De l'Atlantique à l'Oural, Anatolie et Caucase compris.
    gapArea: [-25, 34, 60, 72],
    gapsReport: "docs/a-verifier/vides-carte-europeen.md",
  },
  africain: {
    clip: [-30, -40, 65, 42],
    clipTerritories: true,
    // Du cap Vert à la Somalie, de la Méditerranée au Cap, Madagascar compris.
    gapArea: [-18, -35, 51, 37],
    gapsReport: "docs/a-verifier/vides-carte-africain.md",
    // Asie (Levant, Arabie, Mésopotamie, Iran), Europe du Sud et îles (Chypre, Crète, Sicile,
    // Malte, Baléares), Espagne ; le Sinaï reste dans l'atlas. L'Arabie en escalier le long de
    // la mer Rouge : l'Érythrée, le Tigré et la côte soudanaise restent africains.
    outside: [
      [43, 12.6, 66, 42],
      [41.8, 14.5, 66, 42],
      [41, 16, 66, 42],
      [40, 18, 66, 42],
      [38.6, 20, 66, 42],
      [38, 22, 66, 42],
      [36.7, 24, 66, 42],
      [35.3, 26, 66, 42],
      [35, 29, 66, 42],
      [11.2, 35.6, 66, 42],
      [19, 34.6, 66, 35.6],
      [-30, 36, -1.5, 42],
      [-1.5, 37.4, 11.2, 42],
    ],
  },
  asiatique: {
    // Jusqu'à l'océan Arctique et au détroit de Béring : toute la Sibérie.
    clip: [20, -15, 180, 78],
    clipTerritories: true,
    // Du Levant et de l'Arabie au Japon, de la Sibérie à l'Insulinde.
    gapArea: [34, -11, 180, 75],
    gapsReport: "docs/a-verifier/vides-carte-asiatique.md",
    // Afrique (Égypte et Sinaï, côte africaine de la mer Rouge en escalier, Corne), Europe
    // (Balkans, Grèce et Crète, steppes pontiques, Russie à l'ouest de l'Oural) ; l'Anatolie et
    // le Caucase restent dans l'atlas (AV-S-1-003).
    outside: [
      [20, -15, 52, 12.6],
      [20, 12.6, 43, 14.5],
      [20, 14.5, 41.8, 16],
      [20, 16, 41, 18],
      [20, 18, 40, 20],
      [20, 20, 38.6, 22],
      [20, 22, 38, 24],
      [20, 24, 36.7, 26],
      [20, 26, 35.3, 29],
      [20, 29, 34.9, 31.3],
      [20, 31.3, 26.4, 40.6],
      [20, 40.6, 28.9, 78],
      [28.9, 44.5, 41, 78],
      [41, 47, 60, 78],
    ],
  },
  chretien: {
    clip: [-180, -60, 180, 84],
    clipTerritories: false,
    gapArea: [-170, -56, 180, 72],
    gapsReport: "docs/a-verifier/vides-carte-chretien.md",
    precision: 2,
  },
  bouddhiste: {
    clip: [20, -15, 160, 62],
    clipTerritories: true,
    // De la Volga (Kalmouks) au Japon, de la Mongolie à Java.
    gapArea: [40, -11, 146, 55],
    gapsReport: "docs/a-verifier/vides-carte-bouddhiste.md",
  },
  hindou: {
    clip: [50, -15, 140, 42],
    clipTerritories: true,
    // Du sous-continent indien à l'Insulinde.
    gapArea: [60, -11, 130, 38],
    gapsReport: "docs/a-verifier/vides-carte-hindou.md",
  },
  juif: {
    clip: [-180, -60, 180, 84],
    clipTerritories: false,
    gapArea: [-170, -56, 180, 72],
    gapsReport: "docs/a-verifier/vides-carte-juif.md",
    precision: 2,
  },
  ameriques: {
    clip: [-170, -60, -25, 84],
    clipTerritories: true,
    // De l'Alaska méridional à la Terre de Feu.
    gapArea: [-130, -56, -34, 60],
    gapsReport: "docs/a-verifier/vides-carte-ameriques.md",
  },
};

/** Atlas construits, dans l'ordre de la configuration. */
export function etlAtlases(atlases: readonly Atlas[] = ATLASES): EtlAtlas[] {
  return atlases
    .filter((atlas) => atlas.status !== "coming_soon")
    .map((atlas) => {
      const settings = SETTINGS[atlas.slug];
      if (!settings) throw new Error(`Atlas « ${atlas.slug} » sans réglages du pipeline`);
      return { atlas, ...settings };
    });
}

/** Première année du pipeline : la plus ancienne des atlas construits. */
export function pipelineMinYear(atlases: readonly EtlAtlas[] = etlAtlases()): number {
  if (atlases.length === 0) throw new Error("Aucun atlas construit");
  return Math.min(...atlases.map((a) => a.atlas.minYear));
}

/**
 * Une entité est dans l'atlas si l'une de ses sphères en est. Sans sphère (événements et lieux
 * saisis à la main sans dynastie liée, faits pour l'atlas musulman) : sphère `muslim`.
 */
export function inAtlas(spheres: readonly string[] | undefined, atlas: Atlas): boolean {
  const own = spheres && spheres.length > 0 ? spheres : ["muslim"];
  return atlas.spheres.length === 0 || own.some((s) => atlas.spheres.includes(s as Sphere));
}
