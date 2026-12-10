#!/usr/bin/env node
/**
 * Extrait les notes de release d'une version depuis CHANGELOG.md : la section `## [X.Y.Z] …`
 * jusqu'à la section suivante. Utilisé par le workflow `release` (notes rédigées dans la PR).
 *
 *   node tools/release-notes/release-notes.mjs 0.1.0 [CHANGELOG.md]   # écrit les notes sur stdout
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Corps de la section `## [version]` (sans son titre), ou `null` si elle est absente ou vide. */
export function extractNotes(changelog, version) {
  const lines = changelog.split(/\r?\n/);
  const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const start = lines.findIndex((line) => new RegExp(`^## \\[${escaped}\\]`).test(line));
  if (start === -1) return null;
  const rest = lines.slice(start + 1);
  // Fin : prochaine section de version, ou bloc des liens de référence en bas de fichier.
  const end = rest.findIndex((line) => /^## \[/.test(line) || /^\[[^\]]+\]: /.test(line));
  const body = (end === -1 ? rest : rest.slice(0, end)).join("\n").trim();
  return body === "" ? null : body;
}

/** Titre de la release : « vX.Y.Z — <titre> » si la section en porte un après la date. */
export function releaseTitle(changelog, version) {
  const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const heading = changelog
    .split(/\r?\n/)
    .find((line) => new RegExp(`^## \\[${escaped}\\]`).test(line));
  const title = heading?.split(" — ").slice(2).join(" — ").trim();
  return title ? `v${version} — ${title}` : `v${version}`;
}

function main(version, file = "CHANGELOG.md") {
  if (!version) {
    console.error("Usage : release-notes.mjs <version> [CHANGELOG.md]");
    process.exit(2);
  }
  const changelog = readFileSync(file, "utf8");
  const notes = extractNotes(changelog, version);
  if (!notes) {
    console.error(
      `Aucune section « ## [${version}] » dans ${file} : rédigez les notes avant de publier.`,
    );
    process.exit(1);
  }
  if (process.argv.includes("--title")) console.log(releaseTitle(changelog, version));
  else console.log(notes);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(...process.argv.slice(2).filter((arg) => arg !== "--title"));
}
