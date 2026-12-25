import { describe, expect, it } from 'vitest';
import { ajouterErreur, formaterRapport } from '../src/ui/rapport';

describe('rapport de debug', () => {
  it('contient version, appareil, écran et erreurs, une info par ligne', () => {
    const rapport = formaterRapport({
      version: 'abc1234',
      userAgent: 'Mozilla/5.0 (iPhone)',
      ecran: { largeur: 393, hauteur: 852, ratioPixels: 3 },
      erreurs: ['TypeError: x is undefined', 'Promesse rejetée : boom'],
    });
    expect(rapport).toBe(
      [
        'Échos de Lignée abc1234',
        'Appareil : Mozilla/5.0 (iPhone)',
        'Écran : 393×852 @3x',
        'Erreurs (2) :',
        '- TypeError: x is undefined',
        '- Promesse rejetée : boom',
      ].join('\n'),
    );
  });

  it('dit explicitement quand il n’y a aucune erreur', () => {
    const rapport = formaterRapport({
      version: 'v',
      userAgent: 'ua',
      ecran: { largeur: 1, hauteur: 1, ratioPixels: 1 },
      erreurs: [],
    });
    expect(rapport).toContain('Erreurs : aucune');
  });

  it('garde les erreurs les plus anciennes et compte celles au-delà de la limite', () => {
    let erreurs: string[] = [];
    for (const e of ['a', 'b', 'c', 'd']) erreurs = ajouterErreur(erreurs, e, 2);
    expect(erreurs).toEqual(['a', 'b', '… 2 erreur(s) de plus']);
    erreurs = ajouterErreur(erreurs, 'e', 2);
    expect(erreurs).toEqual(['a', 'b', '… 3 erreur(s) de plus']);
  });
});
