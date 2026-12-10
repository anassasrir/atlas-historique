/**
 * Téléchargement d'un jeu de données figé dans data/sources.lock.json : une seule fois (cache
 * data/raw/), puis vérification de l'empreinte SHA-256 à chaque lecture.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { USER_AGENT } from "./http";

export interface LockedSource {
  version: string;
  license: string;
  url: string;
  file: string;
  sha256: string;
}

export function sha256(data: Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

export async function downloadLocked(source: LockedSource, dir: string): Promise<Uint8Array> {
  const file = path.join(dir, source.file);
  if (!existsSync(file)) {
    const response = await fetch(source.url, { headers: { "User-Agent": USER_AGENT } });
    if (!response.ok) throw new Error(`Téléchargement de ${source.url} : HTTP ${response.status}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(file, new Uint8Array(await response.arrayBuffer()));
  }
  const data = new Uint8Array(readFileSync(file));
  const actual = sha256(data);
  if (actual !== source.sha256)
    throw new Error(
      `${source.file} : empreinte ${actual} au lieu de ${source.sha256} (fichier modifié ou version changée ; supprimer ${file} pour le retélécharger)`,
    );
  return data;
}
