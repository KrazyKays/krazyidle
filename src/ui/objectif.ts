// Prochain objectif de la lignée, affiché en permanence dans la Vie (PREM-3). Pur (aucun DOM).
import { LEGACY, LEGACY_DEF, legacyCost } from '../engine/data';
import { nextRankNeeds } from '../engine/maison';
import type { GameState } from '../engine/state';
import type { Sub } from './nav';

export interface Goal {
  icon: string;
  name: string;
  have: number;
  need: number;
  unit: string;
  /** Sous-onglet où l'objectif s'accomplit ou se suit. */
  sub: Sub;
}

/**
 * Une première amélioration, puis les mécaniques à débloquer (de la moins chère à la plus chère), puis le titre
 * de famille suivant. Null en génération 1 (le tutoriel guide) et au Duché.
 */
export function nextGoal(s: GameState): Goal | null {
  if (!s.ancestors.length) return null;
  const def = Object.keys(s.upgrades).length === 0
    ? LEGACY_DEF.prosperite
    : LEGACY.filter((d) => d.max === 1 && !s.upgrades[d.id]).sort((a, b) => a.base - b.base)[0];
  if (def) return { icon: def.icon, name: def.name, have: s.legacy, need: legacyCost(def, 0), unit: '⚜️', sub: 'heritage' };
  const next = nextRankNeeds(s);
  const part = next?.parts.find((p) => p.have < p.need);
  return next && part ? { icon: '👑', name: next.rank.name, have: part.have, need: part.need, unit: part.label, sub: 'lignee' } : null;
}
