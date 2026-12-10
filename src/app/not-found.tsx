import Link from "next/link";

/** 404 hors langue (chemins non préfixés que le proxy n'a pas redirigés). */
export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body style={{ fontFamily: "sans-serif", padding: "2rem" }}>
        <h1>Page introuvable</h1>
        <Link href="/">Retour au portail</Link>
      </body>
    </html>
  );
}
