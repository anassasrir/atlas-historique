import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("worker MapLibre versionné", () => {
  const { version } = JSON.parse(readFileSync("node_modules/maplibre-gl/package.json", "utf8")) as {
    version: string;
  };
  const file = `public/vendor/maplibre-gl-worker-${version}.mjs`;

  it("correspond à la version installée et est suivi par git (servi tel quel par Vercel)", () => {
    expect(readFileSync(file, "utf8")).toBe(
      readFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "utf8"),
    );
    expect(execFileSync("git", ["ls-files", "--error-unmatch", file]).toString().trim()).toBe(file);
  });
});
