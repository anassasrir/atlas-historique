/**
 * Cache disque des téléchargements (data/raw/, non versionné) : relancer le pipeline sans
 * `--refresh` ne refait aucun appel réseau.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export function createCache(dir: string) {
  return {
    read<T>(key: string): T | undefined {
      const file = path.join(dir, `${key}.json`);
      return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : undefined;
    },
    write(key: string, value: unknown): void {
      mkdirSync(dir, { recursive: true });
      writeFileSync(path.join(dir, `${key}.json`), JSON.stringify(value));
    },
  };
}

export type Cache = ReturnType<typeof createCache>;
