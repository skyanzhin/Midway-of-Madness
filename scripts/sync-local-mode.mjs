import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseKV, flattenValues } from './kv.mjs';
import { RUSSIAN_SOUVENIRS } from './russian-souvenirs.mjs';

const addon = process.env.DOTA_DARK_CARNIVAL_PATH;
if (!addon) throw new Error('Задайте DOTA_DARK_CARNIVAL_PATH');
const dataPath = 'public/data/game.json';
const data = JSON.parse(await readFile(dataPath, 'utf8'));
const russianSouvenirs = { ...JSON.parse(await readFile('scripts/russian-souvenir-base.json', 'utf8')), ...RUSSIAN_SOUVENIRS };
const relics = parseKV(await readFile(`${addon}/scripts/npc/npc_items_relics.txt`, 'utf8')).DOTAAbilities;
const souvenirAffixes = parseKV(await readFile(`${addon}/scripts/npc/npc_items_souvenir_affixes.txt`, 'utf8')).DOTAAbilities;
const skillAffixes = parseKV(await readFile(`${addon}/scripts/npc/npc_items_affixes.txt`, 'utf8')).DOTAAbilities;
const abilities = {
  ...parseKV(await readFile(`${addon}/scripts/npc/npc_abilities_override.txt`, 'utf8')).DOTAAbilities,
  ...parseKV(await readFile(`${addon}/scripts/npc/npc_abilities_custom.txt`, 'utf8')).DOTAAbilities,
};
const heroes = parseKV(await readFile(`${addon}/scripts/npc/npc_heroes_custom.txt`, 'utf8')).DOTAHeroes;
const englishTokens = parseKV(await readFile(`${addon}/resource/addon_english.txt`, 'utf8')).lang.Tokens;
const russianTokens = parseKV(await readFile(`${addon}/resource/addon_russian.txt`, 'utf8')).lang.Tokens;
const internalToSouvenir = new Map();
const souvenirByInternal = new Map();

function resolveText(template, values, block) {
  const allValues = { ...values, AbilityCooldown: block.AbilityCooldown || values.AbilityCooldown || '' };
  return (template || '')
    .replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/%([a-zA-Z0-9_]+)%/g, (_, key) => allValues[key] ?? `%${key}%`)
    .replace(/%%/g, '%').replace(/\\n/g, '\n').trim();
}
function affixValue(key, value) {
  const suffix = /cooldown|mana|cost|reduction|penalty|delay|attack_rate_tooltip|horror_release_threshold/i.test(key) ? '−' : '+';
  return `${suffix}${value}${/%$/.test(key) ? '%' : ''}`;
}
function affixStat(affixId, key) {
  const labels = {
    attack_damage_pct: 'урон атаки', damage: 'урон', radius: 'радиус', duration: 'длительность', cooldown: 'перезарядка',
    chance: 'шанс', count: 'число', range: 'дальность', speed: 'скорость', health: 'здоровье',
    mana: 'мана', barrier: 'барьер', lifesteal: 'вампиризм', armor: 'броня', trail_duration: 'длительность следа',
    napalm_volleys: 'атак с напалмом', captain_agility_gain: 'ловкость за капитана', captain_damage_gain: 'урон Assassinate за капитана',
    impact_pct: 'урон взрыва', slow_duration: 'длительность замедления', spawn_chance: 'шанс призыва', lifesteal_pct: 'вампиризм',
    aoe_per_kill: 'площадь за убийство', solar_guardian_pct: 'сила ауры Solar Guardian', break_of_dawn_duration: 'длительность Break of Dawn', counter_chance: 'шанс контратаки',
  };
  return labels[key] || key.replaceAll('_', ' ');
}

for (const [internal, block] of Object.entries(relics)) {
  const name = englishTokens[`DOTA_Tooltip_Ability_${internal}`];
  if (!name) continue;
  const id = internal.replace('item_dark_carnival_relic_', '').replaceAll('_', '-');
  let souvenir = data.souvenirs.find((entry) => entry.id === id || entry.name === name);
  if (!souvenir) {
    souvenir = { id, name, kind: 'souvenir', icon: `assets/souvenirs/${id}-64.webp`, description: '', cost: 0, augments: [], heroSpecific: true };
    data.souvenirs.push(souvenir);
  }
  souvenir.id = id;
  souvenir.name = name;
  internalToSouvenir.set(internal, souvenir);
  souvenirByInternal.set(souvenir.id, internal);
  const values = flattenValues(block.AbilityValues);
  souvenir.cost = Number(block.ItemCost) || souvenir.cost;
  souvenir.gameValues = values;
  souvenir.icon = `assets/souvenirs/${id}-64.webp`;
  const englishDescription = englishTokens[`DOTA_Tooltip_ability_${internal}_Description`] || englishTokens[`DOTA_Tooltip_Ability_${internal}_Description`] || '';
  const russianDescription = russianTokens[`DOTA_Tooltip_ability_${internal}_Description`] || russianTokens[`DOTA_Tooltip_Ability_${internal}_Description`] || '';
  souvenir.analysisText = resolveText(englishDescription, values, block) || souvenir.analysisText || souvenir.description;
  souvenir.description = resolveText(russianDescription, values, block) || russianSouvenirs[id] || resolveText(englishDescription, values, block) || souvenir.description || souvenir.analysisText;
  souvenir.localAffixes = [];
}
for (const souvenir of data.souvenirs) souvenir.augments = [];
for (const hero of data.heroes) for (const ability of hero.abilities) ability.localAffixes = [];

for (const [affixId, block] of Object.entries(souvenirAffixes)) {
  for (const [internal, values] of Object.entries(block.AbilityValues || {})) {
    const souvenir = internalToSouvenir.get(internal);
    if (!souvenir || typeof values !== 'object') continue;
    const flat = flattenValues(values);
    souvenir.localAffixes.push({ id: affixId, values: flat });
    for (const [key, raw] of Object.entries(flat)) {
      if (/^affix_|^dynamic_|^Calculate/i.test(key)) continue;
      const parts = String(raw).split(/\s+/);
      const stat = affixStat(affixId, key);
      const previous = souvenir.augments.find((entry) => entry.stat === stat && entry.affixId === affixId);
      if (previous) previous.values = parts.map((part) => affixValue(key, part));
      else souvenir.augments.push({ stat, affixId, values: parts.map((part) => affixValue(key, part)) });
    }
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
    const name = englishTokens[`DOTA_Tooltip_ability_${abilityId}`] || englishTokens[`DOTA_Tooltip_Ability_${abilityId}`];
    const ability = hero.abilities.find((entry) => entry.id === abilityId || entry.name === name);
    if (!ability) continue;
    const values = flattenValues(block.AbilityValues);
    ability.gameValues = values;
    ability.analysisText = resolveText(englishTokens[`DOTA_Tooltip_ability_${abilityId}_Description`] || englishTokens[`DOTA_Tooltip_Ability_${abilityId}_Description`] || '', values, block);
    updatedAbilities += 1;
  }
}
for (const [affixId, block] of Object.entries(skillAffixes)) {
  for (const [abilityId, values] of Object.entries(block.AbilityValues || {})) {
    if (typeof values !== 'object') continue;
    for (const hero of data.heroes) {
      const ability = hero.abilities.find((entry) => entry.id === abilityId);
      if (!ability) continue;
      ability.localAffixes.push({ id: affixId, values: flattenValues(values) });
    }
  }
}

const steamInf = await readFile(path.resolve(addon, '../../dota/steam.inf'), 'utf8');
data.mode.gameBuild = steamInf.match(/ClientVersion=(\d+)/)?.[1] || data.mode.gameBuild;
const augmentChunks = await Promise.all([1, 2].map(async (index) => {
  const response = await fetch(`https://midwaymadness.org/_d/midway/souvenir-augments-7022-p${index}`);
  if (!response.ok) throw new Error(`${response.status}: souvenir-augments-${index}`);
  return response.json();
}));
const augmentDetails = new Map(augmentChunks.flatMap((chunk) => Object.values(chunk.byId || {})).map((augment) => [augment.id, augment]));
for (const souvenir of data.souvenirs) {
  for (const localAffix of souvenir.localAffixes) {
    const detail = augmentDetails.get(localAffix.id);
    if (!detail) continue;
    const keys = Object.keys(localAffix.values).filter((key) => !/^affix_|^dynamic_|^Calculate/i.test(key));
    const rows = detail.effect.match(/\d+(?:\.\d+)?%?(?:\s*\/\s*\d+(?:\.\d+)?%?){3}/g) || [];
    if (rows.length !== keys.length) continue;
    keys.forEach((key, index) => {
      const stat = affixStat(localAffix.id, key);
      const augment = souvenir.augments.find((entry) => entry.affixId === localAffix.id && entry.stat === stat);
      if (!augment) return;
      const negative = /cooldown|mana|cost|reduction|penalty|delay|attack_rate_tooltip|horror_release_threshold/i.test(key);
      augment.values = rows[index].split('/').map((part) => {
        const value = part.trim().replace('.', ',');
        return `${negative ? '−' : '+'}${value}`;
      });
    });
  }
}
for (const synergy of data.synergies || []) {
  for (const field of ['essence', 'strength']) synergy[field] = synergy[field].replaceAll('7007', data.mode.gameBuild);
  synergy.implementation = synergy.implementation.map((step) => step.replaceAll('7007', data.mode.gameBuild));
}
for (const exploit of data.exploits || []) {
  for (const field of ['summary', 'evidence', 'strength']) {
    if (exploit[field]) exploit[field] = exploit[field].replaceAll('7007', data.mode.gameBuild);
  }
  exploit.implementation = exploit.implementation.map((step) => step.replaceAll('7007', data.mode.gameBuild));
}

data.mode.localFilesSyncedAt = new Date().toISOString().slice(0, 10);
for (const hero of data.heroes) {
  hero.stats = Object.fromEntries(Object.entries(hero.stats).map(([key, value]) => [key.replace(/^(Сила|Ловкость|Интеллект)основной атрибут$/, '$1 · основной атрибут'), value]));
}
const seenSouvenirIds = new Set();
data.souvenirs = data.souvenirs.map((souvenir) => ({ ...souvenir, id: souvenir.id.replaceAll('_', '-') }))
  .filter((souvenir) => !seenSouvenirIds.has(souvenir.id) && seenSouvenirIds.add(souvenir.id));
await writeFile(dataPath, `${JSON.stringify(data, null, 2).replaceAll('Ё', 'Е').replaceAll('ё', 'е')}\n`);
console.log(`Обновлены ${internalToSouvenir.size} сувениров и ${updatedAbilities} локальных переопределений способностей. Сборка ${data.mode.gameBuild}.`);
