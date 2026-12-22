import { afterEach, describe, expect, it, vi } from "vitest";

import { VIEW_KEY, viewStore } from "./portal-view";

describe("vue du portail", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    viewStore.set("region");
  });

  it("garde la vue choisie dans le navigateur et prévient les abonnés", () => {
    const data = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    });
    const listener = vi.fn();
    const stop = viewStore.subscribe(listener);
    expect(viewStore.get()).toBe("region");
    viewStore.set("religion");
    expect(data.get(VIEW_KEY)).toBe("religion");
    expect(viewStore.get()).toBe("religion");
    expect(listener).toHaveBeenCalledTimes(1);
    stop();
    viewStore.set("region");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("ignore une valeur inconnue", () => {
    vi.stubGlobal("localStorage", { getItem: () => "autre", setItem: () => {} });
    expect(viewStore.get()).toBe("region");
  });

  it("garde la vue en mémoire si le stockage est refusé", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("refusé");
      },
      setItem: () => {
        throw new Error("refusé");
      },
    });
    viewStore.set("religion");
    expect(viewStore.get()).toBe("religion");
  });
});
