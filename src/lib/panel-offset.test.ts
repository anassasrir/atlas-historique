import { afterEach, describe, expect, it, vi } from "vitest";

import {
  clampOffset,
  keyOffset,
  KEY_STEP,
  offsetSnapshot,
  ORIGIN,
  readOffset,
  writeOffset,
} from "./panel-offset";

function stubWindow(storage: Partial<Storage>) {
  const win = { localStorage: storage, dispatchEvent: vi.fn() };
  vi.stubGlobal("window", win);
  vi.stubGlobal(
    "Event",
    class {
      constructor(public type: string) {}
    },
  );
  return win;
}

const memory = () => {
  const data = new Map<string, string>();
  return {
    data,
    storage: {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    },
  };
};

describe("clampOffset", () => {
  const home = { x: 12, y: 12 };
  const size = { width: 200, height: 300 };
  const frame = { width: 1000, height: 600 };

  it("garde un décalage qui laisse le panneau visible", () => {
    expect(clampOffset({ x: 100, y: 50 }, home, size, frame)).toEqual({ x: 100, y: 50 });
  });

  it("ramène le panneau dans le cadre, avec une marge", () => {
    expect(clampOffset({ x: 5000, y: 5000 }, home, size, frame)).toEqual({ x: 780, y: 280 });
    expect(clampOffset({ x: -5000, y: -5000 }, home, size, frame)).toEqual({ x: -4, y: -4 });
  });

  it("panneau plus grand que le cadre : collé au bord haut ou gauche, sans marge", () => {
    expect(clampOffset({ x: 50, y: 50 }, home, { width: 2000, height: 900 }, frame)).toEqual({
      x: -12,
      y: -12,
    });
  });

  it("frise de toute la largeur : aucun décalage horizontal, mais verticalement libre", () => {
    const bar = { width: 1000, height: 80 };
    expect(clampOffset({ x: 30, y: -300 }, { x: 0, y: 520 }, bar, frame)).toEqual({
      x: 0,
      y: -300,
    });
    expect(clampOffset({ x: 0, y: -900 }, { x: 0, y: 520 }, bar, frame)).toEqual({ x: 0, y: -512 });
  });
});

describe("keyOffset", () => {
  it("déplace d'un pas par flèche, de quatre avec Maj", () => {
    expect(keyOffset(ORIGIN, "ArrowRight", false)).toEqual({ x: KEY_STEP, y: 0 });
    expect(keyOffset(ORIGIN, "ArrowLeft", true)).toEqual({ x: -4 * KEY_STEP, y: 0 });
    expect(keyOffset(ORIGIN, "ArrowUp", false)).toEqual({ x: 0, y: -KEY_STEP });
    expect(keyOffset(ORIGIN, "ArrowDown", false)).toEqual({ x: 0, y: KEY_STEP });
    expect(keyOffset(ORIGIN, "Enter", false)).toBeNull();
  });
});

describe("décalage enregistré", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("écrit puis relit ; l'origine efface l'entrée ; prévient l'onglet", () => {
    const { data, storage } = memory();
    const win = stubWindow(storage);
    expect(readOffset("k")).toEqual(ORIGIN);
    writeOffset("k", { x: 40, y: -8 });
    expect(readOffset("k")).toEqual({ x: 40, y: -8 });
    writeOffset("k", ORIGIN);
    expect(data.has("k")).toBe(false);
    expect(win.dispatchEvent).toHaveBeenCalledTimes(2);
  });

  it("valeur illisible ou stockage refusé : origine, sans erreur", () => {
    const { data, storage } = memory();
    stubWindow(storage);
    data.set("k", "{oops");
    expect(readOffset("k")).toEqual(ORIGIN);
    data.set("k", JSON.stringify({ x: "a", y: 3 }));
    expect(readOffset("k")).toEqual(ORIGIN);
    stubWindow({
      getItem: () => {
        throw new Error("refusé");
      },
      setItem: () => {
        throw new Error("refusé");
      },
    });
    expect(readOffset("k")).toEqual(ORIGIN);
    expect(() => writeOffset("k", { x: 1, y: 1 })).not.toThrow();
  });

  it("instantané stable tant que la valeur ne change pas", () => {
    const { storage } = memory();
    stubWindow(storage);
    writeOffset("s", { x: 3, y: 4 });
    const first = offsetSnapshot("s");
    expect(offsetSnapshot("s")).toBe(first);
    writeOffset("s", { x: 5, y: 4 });
    expect(offsetSnapshot("s")).not.toBe(first);
    expect(offsetSnapshot("s")).toEqual({ x: 5, y: 4 });
  });
});
