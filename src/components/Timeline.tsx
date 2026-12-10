import { getLocale, getTranslations } from "next-intl/server";
import type { Atlas } from "@/atlases/config";
import { Link } from "@/i18n/navigation";
import { clampYear } from "@/lib/calendar";
import { isolateLtr, yearLabel } from "@/lib/year-label";
import { direction, type Locale } from "@/i18n/routing";

/**
 * Frise (v0.1.0) : année courante en double calendrier et pas de ±1 / ±10 ans.
 * Rendue côté serveur, sans JavaScript : chaque bouton est un lien `?annee=…`.
 * La lecture automatique et le curseur glissant arrivent avec la carte (v0.3.0).
 */
export async function Timeline({ atlas, year, max }: { atlas: Atlas; year: number; max: number }) {
  const t = await getTranslations("timeline");
  const rtl = direction((await getLocale()) as Locale) === "rtl";
  const label = yearLabel(year, atlas.calendars);
  // En arabe, les nombres et intervalles sont isolés pour garder leur ordre (« 492-493 »).
  const values = rtl
    ? Object.fromEntries(Object.entries(label.values).map(([k, v]) => [k, isolateLtr(v)]))
    : label.values;
  const century = t("century", label.centuryValues);
  const steps = [
    { delta: -10, key: "minus10" },
    { delta: -1, key: "minus1" },
    { delta: 1, key: "plus1" },
    { delta: 10, key: "plus10" },
  ] as const;

  return (
    <section aria-label={t("label")} className="border-line bg-surface border-t px-6 py-4">
      <p data-testid="year-line" className="font-heading text-text text-center text-lg sm:text-xl">
        {t(label.key, { ...values, century })}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {steps.map(({ delta, key }) => {
          const target = clampYear(year + delta, atlas.minYear, max, year);
          return (
            <Link
              key={key}
              href={{ pathname: `/${atlas.slug}`, query: { annee: target } }}
              aria-disabled={target === year}
              className={`border-line rounded-md border px-3 py-1 text-sm ${
                target === year
                  ? "text-muted pointer-events-none opacity-50"
                  : "text-text hover:border-accent"
              }`}
            >
              {t(key)}
            </Link>
          );
        })}
        <form method="get" className="flex items-center gap-2 ps-2">
          <label htmlFor="annee" className="text-muted text-sm">
            {t("inputLabel")}
          </label>
          <input
            id="annee"
            name="annee"
            type="number"
            min={atlas.minYear}
            max={max}
            defaultValue={year}
            className="border-line bg-bg text-text w-24 rounded-md border px-2 py-1"
          />
          <button
            type="submit"
            className="bg-accent text-on-accent rounded-md px-3 py-1 text-sm font-semibold"
          >
            {t("go")}
          </button>
        </form>
      </div>
    </section>
  );
}
