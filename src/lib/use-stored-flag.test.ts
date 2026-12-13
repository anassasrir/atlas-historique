import { afterEach, describe, expect, it, vi } from "vitest";

import { readFlag, subscribeFlags, writeFlag } from "./use-stored-flag";

function stubWindow(storage: Partial<Storage>) {
  const win = {
    localStorage: storage,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  };
  vi.stubGlobal("window", win);
  vi.stubGlobal(
    "Event",
    class {
      constructor(public type: string) {}
    },
  );
  return win;
}

describe("drapeaux du navigateur", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("écrit puis relit, et prévient l'onglet courant", () => {
    const data = new Map<string, string>();
    const win = stubWindow({
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => void data.set(k, v),
    });
    expect(readFlag("k")).toBe(false);
    writeFlag("k", true);
    expect(readFlag("k")).toBe(true);
    expect(win.dispatchEvent).toHaveBeenCalledOnce();
    writeFlag("k", false);
    expect(data.get("k")).toBe("0");
  });

  it("stockage refusé : faux, sans erreur", () => {
    stubWindow({
      getItem: () => {
        throw new Error("refusé");
      },
      setItem: () => {
        throw new Error("refusé");
      },
    });
    expect(readFlag("k")).toBe(false);
    expect(() => writeFlag("k", true)).not.toThrow();
  });

  it("s'abonne aux deux événements et s'en désabonne", () => {
    const win = stubWindow({});
    const onChange = vi.fn();
    subscribeFlags(onChange)();
    expect(win.addEventListener).toHaveBeenCalledTimes(2);
    expect(win.removeEventListener).toHaveBeenCalledTimes(2);
  });
});
