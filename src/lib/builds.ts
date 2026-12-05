import type { GameData, Hero, ResolvedBuild, Souvenir } from '../types';

export function getHero(data: GameData | undefined, heroId?: string) {
  return data?.heroes.find((hero) => hero.id === heroId);
}

export function getSouvenir(data: GameData, souvenirId?: string) {
  return data.souvenirs.find((souvenir) => souvenir.id === souvenirId);
}

export function getDefaultSouvenir(hero: Hero, data: GameData): Souvenir | undefined {
  const recommended = hero.baseBuild.recommendedSouvenirs.find((id) => hero.mainSouvenirIds.includes(id));
  return getSouvenir(data, recommended) || getSouvenir(data, hero.mainSouvenirIds[0]);
}

export function resolveBuild(hero: Hero, data: GameData, souvenirId: string): ResolvedBuild | null {
  const startingSouvenir = getSouvenir(data, souvenirId);
  if (!startingSouvenir) return null;
  const override = hero.buildOverrides[souvenirId] || {};
  const focusAbilityIds = override.focusAbilityIds || [];
  const augmentPriority = [...(override.augmentPriority || hero.baseBuild.augmentPriority)].sort((a, b) => {
    const aFocus = focusAbilityIds.includes(hero.augments.find((entry) => entry.id === a.augmentId)?.abilityId || '');
    const bFocus = focusAbilityIds.includes(hero.augments.find((entry) => entry.id === b.augmentId)?.abilityId || '');
    return Number(bFocus) - Number(aFocus);
  });

  return {
    ...hero.baseBuild,
    ...override,
    id: `${hero.id}-${souvenirId}`,
    name: override.name || `${hero.name}: ${startingSouvenir.name}`,
    summary: override.summary || hero.baseBuild.summary,
    skillOrder: override.skillOrder || hero.baseBuild.skillOrder,
    augmentPriority,
    itemPriority: override.itemPriority || hero.baseBuild.itemPriority,
    situationalItems: override.situationalItems || hero.baseBuild.situationalItems,
    relicPriority: override.relicPriority || hero.baseBuild.relicPriority,
    recommendedSouvenirs: override.recommendedSouvenirs || hero.baseBuild.recommendedSouvenirs,
    cogUpgrades: override.cogUpgrades || hero.baseBuild.cogUpgrades,
    notes: override.notes || hero.baseBuild.notes,
    startingSouvenir,
    focusAbilityIds,
    quality: override.quality || 'analysis',
  };
}

export function buildToText(hero: Hero, build: ResolvedBuild, data: GameData, language: 'ru' | 'en' = 'ru') {
  const en = language === 'en';
  const lines = [
    `${hero.name} — ${build.startingSouvenir.name}`,
    build.summary,
    '',
    `${en ? 'Starting souvenir' : 'Стартовый сувенир'}: ${build.startingSouvenir.name}`,
    build.startingSouvenir.description,
    '',
    en ? 'Abilities:' : 'Способности:',
    ...build.skillOrder.map((step) => `- ${hero.abilities.find((ability) => ability.id === step.abilityId)?.name || step.abilityId}: ${step.description}`),
    '',
    en ? 'Augments:' : 'Примочки:',
    ...build.augmentPriority.map((priority) => {
      const augment = hero.augments.find((entry) => entry.id === priority.augmentId);
      return `- ${augment?.name || priority.augmentId}: ${augment?.values.join(' / ') || ''}. ${priority.reason}`;
    }),
    '',
    en ? 'Items:' : 'Предметы:',
    ...build.itemPriority.map((priority) => `- ${data.items.find((item) => item.id === priority.itemId)?.name || priority.itemId} [${priority.tier}]: ${priority.reason}`),
    '',
    en ? 'Cog upgrades:' : 'Улучшения за шестеренки:',
    ...build.cogUpgrades.map((upgrade) => `- ${upgrade.points} ${en ? 'points' : 'очков'}: ${upgrade.recommendation}`),
  ];
  return lines.filter(Boolean).join('\n');
}

export function heroRoles(hero: Hero) {
  if (hero.roles.length) return hero.roles;
  const text = `${hero.summary} ${hero.baseBuild.summary}`.toLowerCase();
  const roles: string[] = [];
  if (/атак|с руки|крит|ловкост/.test(text)) roles.push('Атака');
  if (/заклин|способност|магическ|прокаст/.test(text)) roles.push('Заклинания');
  if (/танк|брон|здоров|провок|живуч/.test(text)) roles.push('Выживание');
  if (/контрол|стяг|оглуш|дизейбл/.test(text)) roles.push('Контроль');
  return roles.length ? roles.slice(0, 2) : ['Гибкий билд'];
}
