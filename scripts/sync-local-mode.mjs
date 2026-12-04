import { readFile, writeFile } from 'node:fs/promises';
import { parseKV, flattenValues } from './kv.mjs';

const addon = process.env.DOTA_DARK_CARNIVAL_PATH;
const tokensPath = process.env.DOTA_DARK_CARNIVAL_TOKENS_PATH;
if (!addon || !tokensPath) throw new Error('Задайте DOTA_DARK_CARNIVAL_PATH и DOTA_DARK_CARNIVAL_TOKENS_PATH');
const dataPath = 'public/data/game.json';
const data = JSON.parse(await readFile(dataPath, 'utf8'));
const relics = parseKV(await readFile(`${addon}/scripts/npc/npc_items_relics.txt`, 'utf8')).DOTAAbilities;
const souvenirAffixes = parseKV(await readFile(`${addon}/scripts/npc/npc_items_souvenir_affixes.txt`, 'utf8')).DOTAAbilities;
const skillAffixes = parseKV(await readFile(`${addon}/scripts/npc/npc_items_affixes.txt`, 'utf8')).DOTAAbilities;
const abilities = {
  ...parseKV(await readFile(`${addon}/scripts/npc/npc_abilities_override.txt`, 'utf8')).DOTAAbilities,
  ...parseKV(await readFile(`${addon}/scripts/npc/npc_abilities_custom.txt`, 'utf8')).DOTAAbilities,
};
const heroes = parseKV(await readFile(`${addon}/scripts/npc/npc_heroes_custom.txt`, 'utf8')).DOTAHeroes;
const tokens = parseKV(await readFile(tokensPath, 'utf8')).lang.Tokens;
const internalToSouvenir = new Map();
const souvenirByInternal = new Map();
for (const [internal, block] of Object.entries(relics)) {
  const name = tokens[`DOTA_Tooltip_Ability_${internal}`];
  const souvenir = data.souvenirs.find((entry) => entry.name === name);
  if (!souvenir) continue;
  internalToSouvenir.set(internal, souvenir);
  souvenirByInternal.set(souvenir.id, internal);
  const values = flattenValues(block.AbilityValues);
  souvenir.cost = Number(block.ItemCost) || souvenir.cost;
  souvenir.gameValues = values;
  souvenir.analysisText = resolveText(tokens[`DOTA_Tooltip_ability_${internal}_Description`] || '', values, block);
}

const updatedDescriptions = {
  'Chilling Cane': 'После изучения Arcane Aura появляется переключаемая способность. Пока она включена, заклинания Crystal Maiden расходуют на 20% больше маны и наносят на 20% больше урона.',
  'Keen Beacon': 'Каждые 3 примененных заклинания устанавливают рядом 2 турели. Их падение наносит 50 магического урона в радиусе 250 и отбрасывает врагов. Турель выпускает ракету раз в 1 с в течение 9 с. Ракета наносит 40 + 50% от интеллекта магического урона, а врагам в радиусе 200 — 50% этого урона.',
  'Scattering Prism': 'Focus Fire можно применить на себя для использования Whirlwind: атаки выбирают случайных врагов в пределах дальности атаки +150. Whirlwind совершает фиксированное число атак в секунду, поражает одну цель не чаще раза в 4 выстрела и приоритетно выбирает героев. Длительность — половина длительности Focus Fire.',
  "Shadowhawk's Charm": 'Raven’s Veil можно изучить на 1-м уровне, ее максимальный уровень увеличен на 1. Эффект также распространяется на союзников. Срабатывание метки сокращает перезарядку самой долгой способности Kez и парной способности на 3 с и дает невидимость Raven’s Veil на 3 с.',
  'Spare Coil': 'Радиус взрыва Reactive Tazer увеличен на 200. Способность раз в 1 с поражает врагов в радиусе взрыва периодическими разрядами. Reactive Tazer можно применить на точку, установив Tesla Coil: она бьет врагов разрядами, существует вдвое дольше Reactive Tazer и взрывается по завершении.',
  'Training Scope': 'Assassinate можно изучить на 1-м уровне, ее максимальный уровень увеличен на 1. Выстрел пробивает цель и поражает конус позади нее, нанося 60% урона Assassinate. Каждый убитый выстрелом капитан навсегда дает Sniper +3 к ловкости, +30 к урону Assassinate и 5% сокращения времени применения, вплоть до 50%.',
};
for (const souvenir of data.souvenirs) {
  if (updatedDescriptions[souvenir.name]) souvenir.description = updatedDescriptions[souvenir.name];
  souvenir.localAffixes = [];
}
for (const hero of data.heroes) {
  for (const ability of hero.abilities) ability.localAffixes = [];
}

function resolveText(template, values, block) {
  const allValues = { ...values, AbilityCooldown: block.AbilityCooldown || values.AbilityCooldown || '' };
  return template.replace(/<br\s*\/?\s*>/gi, '\n').replace(/%([a-zA-Z0-9_]+)%/g, (_, key) => allValues[key] ?? `%${key}%`).replace(/%%/g, '%');
}

for (const [affixId, block] of Object.entries(souvenirAffixes)) {
  for (const [internal, values] of Object.entries(block.AbilityValues || {})) {
    const souvenir = internalToSouvenir.get(internal);
    if (!souvenir || typeof values !== 'object') continue;
    souvenir.localAffixes ||= [];
    souvenir.localAffixes.push({ id: affixId, values: flattenValues(values) });
  }
}

const heroAliases = { timbersaw: 'shredder', windranger: 'windrunner' };
let updatedAbilities = 0;
for (const hero of data.heroes) {
  const internalHero = `npc_dota_hero_${heroAliases[hero.id] || hero.id.replaceAll('-', '_')}`;
  const heroBlock = Object.values(heroes).find((block) => block.override_hero === internalHero);
  if (!heroBlock) continue;
  for (const [slot, abilityId] of Object.entries(heroBlock)) {
    if (!/^Ability\d+$/.test(slot) || !abilities[abilityId]) continue;
    const block = abilities[abilityId];
    const name = tokens[`DOTA_Tooltip_ability_${abilityId}`] || tokens[`DOTA_Tooltip_Ability_${abilityId}`];
    const ability = hero.abilities.find((entry) => entry.id === abilityId || entry.name === name);
    if (!ability) continue;
    const values = flattenValues(block.AbilityValues);
    ability.gameValues = values;
    ability.analysisText = resolveText(tokens[`DOTA_Tooltip_ability_${abilityId}_Description`] || tokens[`DOTA_Tooltip_Ability_${abilityId}_Description`] || '', values, block);
    updatedAbilities += 1;
  }
}

for (const [affixId, block] of Object.entries(skillAffixes)) {
  for (const [abilityId, values] of Object.entries(block.AbilityValues || {})) {
    if (typeof values !== 'object') continue;
    for (const hero of data.heroes) {
      const ability = hero.abilities.find((entry) => entry.id === abilityId);
      if (!ability) continue;
      ability.localAffixes ||= [];
      ability.localAffixes.push({ id: affixId, values: flattenValues(values) });
    }
  }
}

data.mode.gameBuild = '7007';
data.mode.localFilesSyncedAt = '2026-12-05';
await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Обновлены ${internalToSouvenir.size} сувениров и ${updatedAbilities} локальных переопределений способностей.`);
