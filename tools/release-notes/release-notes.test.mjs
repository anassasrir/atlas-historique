import assert from "node:assert/strict";
import { test } from "node:test";
import { extractNotes, releaseTitle } from "./release-notes.mjs";

const CHANGELOG = `# Journal des modifications

## [Non publié]

## [0.1.0] — 2026-12-11 — Socle

### En bref
Le socle.

### Comment tester
pnpm dev

## [0.0.1] — 2026-12-10 — Cadrage

Cadrage.

[Non publié]: https://example.com/compare
[0.1.0]: https://example.com/v0.1.0
`;

test("extrait la section d'une version jusqu'à la suivante", () => {
  assert.equal(
    extractNotes(CHANGELOG, "0.1.0"),
    "### En bref\nLe socle.\n\n### Comment tester\npnpm dev",
  );
});

test("dernière version : s'arrête aux liens de référence", () => {
  assert.equal(extractNotes(CHANGELOG, "0.0.1"), "Cadrage.");
});

test("version absente ou section vide : null", () => {
  assert.equal(extractNotes(CHANGELOG, "9.9.9"), null);
  assert.equal(extractNotes("## [1.0.0] — 2026-01-01\n\n## [0.9.0]\nx", "1.0.0"), null);
});

test("ne confond pas 0.1.0 et 0.1.01", () => {
  assert.equal(extractNotes("## [0.1.01]\nautre\n", "0.1.0"), null);
});

test("fins de ligne Windows", () => {
  assert.equal(extractNotes(CHANGELOG.replaceAll("\n", "\r\n"), "0.0.1"), "Cadrage.");
});

test("titre : « vX.Y.Z — titre », ou la version seule", () => {
  assert.equal(releaseTitle(CHANGELOG, "0.1.0"), "v0.1.0 — Socle");
  assert.equal(releaseTitle("## [2.0.0] — 2027-01-01\nx", "2.0.0"), "v2.0.0");
});
