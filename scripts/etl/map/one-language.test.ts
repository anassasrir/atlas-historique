import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyEntityNames, ARABIC_SCRIPT, oneLanguage, withoutArabic } from "./one-language";

describe("withoutArabic", () => {
  it.each([
    ["Saladin (en arabe : صلاح الدين الأيوبي), né en 1138", "Saladin, né en 1138"],
    [
      "Shajar al-Durr (Arabic: شجر الدر, lit. 'Tree of Pearls')",
      "Shajar al-Durr (lit. 'Tree of Pearls')",
    ],
    ["al-Jazarī (1136–1206, Arabic: الجَزَرِيّ, [ældʒæzæriː])", "al-Jazarī (1136–1206, [ældʒæzæriː])"],
    ["Raziyya (Persian: جلالت الدین رضیہ; c. 1205 – 1240)", "Raziyya (c. 1205 – 1240)"],
    ["Fârâbî (en arabe فارابي), de son nom", "Fârâbî, de son nom"],
    ["Hürrem (en turc ottoman : خرّم سلطان), connue", "Hürrem, connue"],
    ["Maçoudi (en arabe : علی بن حسین مسعودی Abū al-Ḥasan)", "Maçoudi (en arabe : Abū al-Ḥasan)"],
    [
      "des philosophes (en persan : فلاسفه / falâsefe) et",
      "des philosophes (en persan : falâsefe) et",
    ],
    ["Ibn Khaldoun (nom complet : أبو زيد (Abu Zayd))", "Ibn Khaldoun (nom complet : (Abu Zayd))"],
    ["Hawqal (محمد أبو القاسم بن حوقل), also", "Hawqal, also"],
    ["le titre « الناصر » porté", "le titre porté"],
    [
      "al-Maari (arabe : المعري, nom complet : ('Abū) né en 973",
      "al-Maari (nom complet : ('Abū) né en 973",
    ],
    ["al-Andalusī — en arabe : الأندلسي), né en 1165", "al-Andalusī), né en 1165"],
    ["المرية", ""],
    ["Sans arabe (rien) ici", "Sans arabe (rien) ici"],
  ])("%s", (before, after) => expect(withoutArabic(before)).toBe(after));
});

describe("oneLanguage", () => {
  it("nettoie les textes, retire ce qui devient vide, garde recherche et attribution", () => {
    const data = {
      ar: "ابن خلدون",
      author: "مريم",
      bio: ["Ibn Khaldoun (en arabe : ابن خلدون) naît à Tunis."],
      works: ["الموجز"],
      place: "المرية",
      empty: [],
      year: 1332,
      none: null,
    };
    expect(oneLanguage(data, "fr")).toEqual({
      ar: "ابن خلدون",
      author: "مريم",
      bio: ["Ibn Khaldoun naît à Tunis."],
      empty: [],
      year: 1332,
      none: null,
    });
    expect(oneLanguage(data, "ar")).toBe(data);
  });
});

describe("applyEntityNames", () => {
  it("complète les noms et garde l'arabe", () => {
    const entities = [
      { wikidataId: "Q2105", name: { ar: "جاك شيراك" } },
      { wikidataId: "Q1", name: { fr: "Autre" } },
    ];
    const csv = "wikidata_id,name_fr,name_en\nQ2105,Jacques Chirac,Jacques Chirac\n";
    expect(applyEntityNames(entities, csv)).toBe(1);
    expect(entities[0]!.name).toEqual({
      ar: "جاك شيراك",
      fr: "Jacques Chirac",
      en: "Jacques Chirac",
    });
    expect(entities[1]!.name).toEqual({ fr: "Autre" });
  });

  it("ajoute l'arabe seul, sans toucher aux autres langues", () => {
    const entities = [{ wikidataId: "Q18820", name: { fr: "château du Wawel" } }];
    applyEntityNames(entities, "wikidata_id,name_fr,name_en,name_ar\nQ18820,,,قلعة فافل\n");
    expect(entities[0]!.name).toEqual({ fr: "château du Wawel", ar: "قلعة فافل" });
  });
});

describe("fichiers publiés", () => {
  const root = "public/atlas";
  const files = readdirSync(root).flatMap((atlas) =>
    ["details", "famous", "layers", "panel"].flatMap((name) =>
      ["fr", "en"].map((locale) => `${root}/${atlas}/${name}.${locale}.json`),
    ),
  );
  it.each(files.filter((f) => existsSync(f)))("aucune écriture arabe : %s", (file) => {
    const text = JSON.stringify(JSON.parse(readFileSync(file, "utf8")), (key, value: unknown) =>
      key === "ar" || key === "author" ? undefined : value,
    );
    expect(ARABIC_SCRIPT.exec(text)?.index).toBeUndefined();
  });
});
