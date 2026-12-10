import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadLocked, sha256 } from "./download";

const content = new TextEncoder().encode("données figées");
const source = {
  version: "v1",
  license: "CC BY 4.0",
  url: "https://exemple.test/data.zip",
  file: "data.zip",
  sha256: sha256(content),
};

describe("downloadLocked", () => {
  const dirs: string[] = [];
  const tempDir = () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "etl-dl-"));
    dirs.push(dir);
    return path.join(dir, "cache");
  };
  afterEach(() => {
    vi.unstubAllGlobals();
    dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true }));
  });

  it("télécharge une fois, vérifie l'empreinte, puis lit le cache", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(content));
    vi.stubGlobal("fetch", fetchMock);
    const dir = tempDir();
    expect(await downloadLocked(source, dir)).toEqual(content);
    expect(existsSync(path.join(dir, "data.zip"))).toBe(true);
    expect(await downloadLocked(source, dir)).toEqual(content);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("refuse un fichier dont l'empreinte diffère", async () => {
    const dir = tempDir();
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "data.zip"), "modifié");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(downloadLocked(source, dir)).rejects.toThrow("empreinte");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("signale un échec HTTP", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 404 })));
    await expect(downloadLocked(source, tempDir())).rejects.toThrow("HTTP 404");
  });
});
