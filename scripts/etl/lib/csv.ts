/**
 * Lecture CSV minimale (RFC 4180) pour les fichiers éditoriaux de data/curated/ :
 * séparateur virgule, champs entre guillemets possibles (avec "" pour un guillemet), en-tête requis.
 */
export function parseCsv(text: string): Record<string, string>[] {
  const rows = splitRows(text.replace(/^﻿/, ""));
  const header = rows.shift();
  if (!header) return [];
  return rows
    .filter((row) => row.some((cell) => cell !== ""))
    .map((row, index) => {
      if (row.length !== header.length)
        throw new Error(
          `CSV ligne ${index + 2} : ${row.length} colonnes au lieu de ${header.length}`,
        );
      return Object.fromEntries(header.map((key, i) => [key, row[i] ?? ""]));
    });
}

function splitRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
