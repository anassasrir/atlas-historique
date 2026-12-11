/** Types de polylabel (ISC, mapbox) : pôle d'inaccessibilité d'un polygone. */
declare module "polylabel" {
  export default function polylabel(
    polygon: number[][][],
    precision?: number,
  ): [number, number] & { distance: number };
}
