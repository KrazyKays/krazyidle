import { expect, test } from 'vitest';
import { CHARGE_IDS, chargeSvg, shieldSvg } from '../src/ui/heraldry';

test('les douze emblèmes enregistrés dans les sauvegardes et les codes d\'alliance existent toujours', () => {
  expect(CHARGE_IDS).toEqual(['🦁', '🦅', '🐺', '🐉', '🦌', '🌙', '☀️', '🌹', '🦉', '🐻', '⚔️', '🗝️']);
});

test('un emblème inconnu laisse un écu vide au lieu de planter', () => {
  expect(shieldSvg('?')).not.toContain('hd-charge');
  expect(chargeSvg('?')).not.toContain('hd-charge');
});
