import { afterEach, describe, expect, it, vi } from "vitest";

import { COMPACT_QUERY, sheetAfterDrag, subscribeMedia } from "./use-media-query";

function stubMatchMedia(matches: boolean) {
  const list = { matches, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  vi.stubGlobal("window", { matchMedia: vi.fn(() => list) });
  return list;
}

describe("sheetAfterDrag", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("un appui bascule entre mi-hauteur et pleine hauteur", () => {
    expect(sheetAfterDrag("half", 0)).toBe("full");
    expect(sheetAfterDrag("full", 3)).toBe("half");
  });

  it("glisser vers le haut agrandit, vers le bas réduit puis ferme", () => {
    expect(sheetAfterDrag("half", -80)).toBe("full");
    expect(sheetAfterDrag("full", 80)).toBe("half");
    expect(sheetAfterDrag("half", 80)).toBe("closed");
  });

  it("un petit glissement ne change rien", () => {
    expect(sheetAfterDrag("half", 20)).toBe("half");
    expect(sheetAfterDrag("full", -20)).toBe("full");
  });
});

describe("useMediaQuery", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("suit la requête média et s'en désabonne", () => {
    const list = stubMatchMedia(true);
    const onChange = vi.fn();
    const stop = subscribeMedia(COMPACT_QUERY)(onChange);
    expect(list.addEventListener).toHaveBeenCalledWith("change", onChange);
    stop();
    expect(list.removeEventListener).toHaveBeenCalledWith("change", onChange);
  });
});
