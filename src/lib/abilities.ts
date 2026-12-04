import type { Ability, Hero } from '../types';

const UTILITY_ABILITIES = new Set([
  'End Sharpshooter', 'Stop Freezing Field', 'Focus Fire Cancel', 'Release Illuminate',
  'Return', 'Return Chakram', 'Cancel', 'Detonate Tazer', 'Detonate M.A.D.',
  'Throw', 'Spit Out',
]);

export function isInnate(ability: Ability) {
  return ability.tags.some((tag) => tag.toLowerCase().includes('врожд'));
}

export function getLevelableAbilities(hero: Hero) {
  return hero.abilities.filter((ability) => !isInnate(ability) && !UTILITY_ABILITIES.has(ability.name));
}
