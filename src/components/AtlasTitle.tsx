import { useTranslations } from "next-intl";
import { themeOf } from "@/atlases/config";
import { AtlasEmblem } from "./AtlasEmblem";

const SIZES = {
  md: { text: "text-lg sm:text-xl", emblem: "size-7" },
  // En-tête : une seule ligne, coupée au besoin, pour une hauteur fixe dans toutes les langues.
  lg: { text: "truncate text-base sm:text-2xl", emblem: "hidden size-10 sm:block" },
} as const;

/**
 * Nom d'un atlas dans sa propre police, avec son emblème : le même partout (en-tête, cartes et
 * encarts du portail, catalogue). Sans atlas : le nom du site, dans la police du portail.
 */
export function AtlasTitle({
  atlas,
  as: Tag = "span",
  size = "md",
  emblem = true,
  testId,
}: {
  atlas?: string;
  as?: "span" | "h2";
  size?: keyof typeof SIZES;
  emblem?: boolean;
  testId?: string;
}) {
  const t = useTranslations();
  return (
    <div className="text-accent flex min-w-0 items-center gap-3">
      {emblem && <AtlasEmblem atlas={atlas} className={`${SIZES[size].emblem} shrink-0`} />}
      <Tag
        data-heading={themeOf(atlas)}
        data-testid={testId}
        className={`font-heading leading-tight ${SIZES[size].text}`}
      >
        {atlas ? t(`atlases.${atlas}.name`) : t("header.title")}
      </Tag>
    </div>
  );
}
