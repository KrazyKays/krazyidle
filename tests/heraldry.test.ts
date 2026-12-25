import { expect, test } from 'vitest';
import { CHARGE_IDS, chargeSvg, shieldSvg } from '../src/ui/heraldry';

test('les douze emblèmes enregistrés dans les sauvegardes et les codes d\'alliance existent toujours', () => {
  expect(CHARGE_IDS).toEqual(['🦁', '🦅', '🐺', '🐉', '🦌', '🌙', '☀️', '🌹', '🦉', '🐻', '⚔️', '🗝️']);
});

test('un emblème inconnu laisse un écu vide au lieu de planter', () => {
  expect(shieldSvg('?')).not.toContain('hd-charge');
  expect(chargeSvg('?')).not.toContain('hd-charge');
});

test('une couleur piégée venue d\'une sauvegarde importée n\'atteint jamais le HTML', () => {
  const quarter = { crest: '🦁', color: '"/><image href="x" onerror="alert(1)"/><path d="' };
  expect(shieldSvg('🦁', 'plein', { quarter })).not.toContain('onerror');
  expect(shieldSvg('🦁', 'plein', { quarter: { crest: '🦁', color: '#1565c0' } })).toContain('fill="#1565c0"');
});
