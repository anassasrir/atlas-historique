import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-heading text-accent text-3xl">{t("title")}</h1>
      <p className="text-muted mt-4">{t("text")}</p>
      <Link href="/" className="text-accent mt-8 inline-block underline underline-offset-4">
        {t("back")}
      </Link>
    </main>
  );
}
