// Rapport « ?debug=1 » que le propriétaire colle dans le chat (il n'a pas de console sur téléphone). Pur, testé.

export interface InfosRapport {
  version: string;
  userAgent: string;
  ecran: { largeur: number; hauteur: number; ratioPixels: number };
  erreurs: readonly string[];
}

export function formaterRapport(infos: InfosRapport): string {
  const { largeur, hauteur, ratioPixels } = infos.ecran;
  const lignes = [
    `Échos de Lignée ${infos.version}`,
    `Appareil : ${infos.userAgent}`,
    `Écran : ${largeur}×${hauteur} @${ratioPixels}x`,
  ];
  if (infos.erreurs.length === 0) lignes.push('Erreurs : aucune');
  else lignes.push(`Erreurs (${infos.erreurs.length}) :`, ...infos.erreurs.map((e) => `- ${e}`));
  return lignes.join('\n');
}

const PREFIXE_SURPLUS = '… ';

/** Garde les `max` premières erreurs (la première est souvent la cause) et compte les suivantes. */
export function ajouterErreur(erreurs: readonly string[], erreur: string, max: number): string[] {
  if (erreurs.length < max) return [...erreurs, erreur];
  const surplus = erreurs[max]?.startsWith(PREFIXE_SURPLUS) ? Number.parseInt(erreurs[max].slice(2)) : 0;
  return [...erreurs.slice(0, max), `${PREFIXE_SURPLUS}${surplus + 1} erreur(s) de plus`];
}
