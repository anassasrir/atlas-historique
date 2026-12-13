import { describe, expect, it } from "vitest";
import { fillFrenchNames, frenchName } from "./names";

describe("frenchName", () => {
  it("batailles, ordinales et navales, élision devant une voyelle", () => {
    expect(frenchName("Battle of Ray")).toBe("Bataille de Ray");
    expect(frenchName("Battle of the Al Hira Canal")).toBe("Bataille d'Al Hira Canal");
    expect(frenchName("battle at al-Yaqusah")).toBe("Bataille d'al-Yaqusah");
    expect(frenchName("First battle of Dongola")).toBe("Première bataille de Dongola");
    expect(frenchName("Second Naval Battle of Tripoli")).toBe(
      "Deuxième bataille navale de Tripoli",
    );
  });

  it("sièges, prises, conquêtes, sacs et chutes", () => {
    expect(frenchName("Siege of Raqqa")).toBe("Siège de Raqqa");
    expect(frenchName("First Siege of Ceuta")).toBe("Premier siège de Ceuta");
    expect(frenchName("Third siege of Ceuta")).toBe("Troisième siège de Ceuta");
    expect(frenchName("Capture of Agadir")).toBe("Prise d'Agadir");
    expect(frenchName("Conquest of the Maghreb")).toBe("Conquête de Maghreb");
    expect(frenchName("Sack of Amorium")).toBe("Sac d'Amorium");
    expect(frenchName("Fall of Granada")).toBe("Chute de Granada");
  });

  it("combats datés ; mois inconnu et tournure inconnue : aucun nom", () => {
    expect(frenchName("Action of 2 July 1518")).toBe("Combat du 2 juillet 1518");
    expect(frenchName("Action of 1 May 1650")).toBe("Combat du 1er mai 1650");
    expect(frenchName("Action of 2 Julember 1518")).toBeUndefined();
    expect(frenchName("Ottoman–Safavid War")).toBeUndefined();
  });
});

describe("fillFrenchNames", () => {
  it("complète seulement les événements sans nom français", () => {
    const entities = [
      { kind: "event", name: { en: "Siege of Raqqa" } },
      { kind: "event", name: { fr: "Bataille de Hattin", en: "Battle of Hattin" } },
      { kind: "event", name: { en: "Ottoman–Safavid War" } },
      { kind: "event", name: {} },
      { kind: "place", name: { en: "Battle of Nowhere" } },
    ];
    expect(fillFrenchNames(entities)).toBe(1);
    expect(entities.map((e) => (e.name as { fr?: string }).fr)).toEqual([
      "Siège de Raqqa",
      "Bataille de Hattin",
      undefined,
      undefined,
      undefined,
    ]);
  });
});
