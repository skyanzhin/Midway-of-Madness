import { readFile, writeFile } from 'node:fs/promises';
import { parseKV, flattenValues } from './kv.mjs';

const dataPath = 'public/data/game.json';
const addon = process.env.DOTA_DARK_CARNIVAL_PATH;
if (!addon) throw new Error('Задайте DOTA_DARK_CARNIVAL_PATH');
const data = JSON.parse(await readFile(dataPath, 'utf8'));
const affixes = parseKV(await readFile(`${addon}/scripts/npc/npc_items_affixes.txt`, 'utf8')).DOTAAbilities;
const englishTokens = parseKV(await readFile(`${addon}/resource/addon_english.txt`, 'utf8')).lang.Tokens;

async function loadChunks(prefix, count, field) {
  const chunks = await Promise.all(Array.from({ length: count }, async (_, index) => {
    const response = await fetch(`https://midwaymadness.org/_d/midway/${prefix}${index + 1}`);
    if (!response.ok) throw new Error(`${response.status}: ${prefix}-${index + 1}`);
    return response.json();
  }));
  return chunks.flatMap((chunk) => chunk[field] || []);
}

const profiles = await loadChunks('heroes-detail-7022-p', 5, 'heroes');
const shopItems = await loadChunks('dota-final-items-7022-p', 4, 'items');
const antiques = await loadChunks('antiques-7022-p', 4, 'items');
const normalize = (id) => id.replace(/^item_dark_carnival_relic_/, '').replaceAll('_', '-');
const souvenirIds = new Set(data.souvenirs.map((souvenir) => souvenir.id));
const itemAliases = {
  'aghanims-scepter': 'ultimate-scepter', 'assault-cuirass': 'assault', 'battle-fury': 'bfury',
  daedalus: 'greater-crit', parasma: 'devastator', 'sabatons-of-mordiggian': 'berserkers-sabatons',
  'pipe-of-insight': 'pipe', gleipnir: 'gungir', 'eye-of-skadi': 'skadi',
};
const heroAliases = { timbersaw: 'shredder', windranger: 'windrunner' };
const antiqueAliases = { 'book-of-the-dead': 'necronomicon-4' };
const itemIds = new Set(data.items.map((item) => item.id));

function pool(ids) {
  return ids.map(normalize).filter((id, index, all) => {
    if (!souvenirIds.has(id)) throw new Error(`Нет сувенира ${id}`);
    return all.indexOf(id) === index;
  });
}

const STAT_LABELS = {
  AbilityCooldown: ['перезарядка', 'cooldown'], AbilityManaCost: ['расход маны', 'mana cost'], additional_levels: ['уровень способности', 'ability level'],
  impact_damage: ['урон столкновения', 'impact damage'], impact_radius: ['радиус столкновения', 'impact radius'], root_duration: ['длительность корней', 'root duration'],
  horror_health: ['здоровье ужасов', 'horror health'], horror_damage_tooltip: ['урон ужасов', 'horror damage'], horror_damage_min: ['минимальный урон ужасов', 'minimum horror damage'], horror_damage_max: ['максимальный урон ужасов', 'maximum horror damage'], horror_speed: ['скорость ужасов', 'horror movement speed'],
  damage_per_second: ['урон в секунду', 'damage per second'], pull_damage: ['урон притягивания', 'pull impact damage'], tentacle_range: ['радиус захвата', 'tentacle grab radius'], latch_range: ['дальность связи', 'latch range'], slow_pct: ['замедление передвижения', 'movement slow'], pull_break_distance: ['дальность разрыва', 'pull break distance'],
  damage: ['урон', 'damage'], projectile_count: ['число волн', 'projectile count'], projectile_width_end: ['ширина конуса', 'cone end width'], radial_blast_radius: ['радиус кругового крика', 'radial shriek radius'],
  duration: ['длительность', 'duration'], shield_base: ['базовый барьер', 'all-damage barrier'], damage_radius: ['радиус урона', 'damage radius'], engorge_damage: ['урон Engorge', 'Engorge damage'], horror_release_threshold: ['порог освобождения ужасов', 'horror release threshold'],
  bonus_magic_damage: ['дополнительный магический урон', 'bonus magic damage'], absolute_no_cc_damage: ['урон по невосприимчивым к контролю', 'damage against CC-immune enemies'],
  attack_range: ['дальность атаки', 'attack range'], slow_duration: ['длительность замедления', 'slow duration'], attack_rate_tooltip: ['интервал атаки', 'attack interval'],
  swipe_damage: ['урон взмаха', 'swipe damage'], smash_damage: ['урон удара', 'smash damage'], swipe_radius: ['радиус взмаха', 'swipe radius'], smash_radius: ['радиус удара', 'smash radius'], smash_stun_duration: ['оглушение ударом', 'smash stun'],
  hammer_damage: ['урон молота', 'hammer damage'], burn_damage: ['урон огненного следа', 'fire trail damage'], flare_debuff_duration: ['длительность замедления следа', 'trail debuff duration'], range: ['дальность броска', 'throw range'], flare_radius: ['радиус огненного следа', 'fire trail radius'],
  heal_pct: ['лечение по капитанам', 'Captain healing'], heal_pct_from_units: ['лечение по обычным существам', 'unit healing'], heal_radius: ['радиус лечения', 'heal radius'], bonus_damage: ['дополнительный урон', 'bonus damage'], dmg_pct_per_stack: ['базовый урон за заряд', 'base damage per stack'],
  base_heal: ['лечение импульсом', 'pulse healing'], base_damage: ['урон импульсом', 'pulse damage'], radius: ['радиус', 'radius'], land_stun_duration: ['оглушение при приземлении', 'landing stun'], land_damage: ['урон при приземлении', 'landing damage'], scepter_aura_duration: ['длительность ауры Scepter', 'Scepter aura duration'],
};

function affixValue(key, value) {
  const suffix = /cooldown|mana|cost|reduction|attack_rate_tooltip/i.test(key) ? '−' : '+';
  const percent = /pct|AbilityCooldown|AbilityManaCost|attack_rate_tooltip|horror_release_threshold/.test(key);
  return `${suffix}${String(value).replace('.', ',')}${percent ? '%' : ''}`;
}

function heroAugments(hero) {
  let index = 0;
  const result = [];
  for (const [affixId, block] of Object.entries(affixes)) {
    if (!affixId.includes(`affix_${hero.id}_`)) continue;
    for (const [abilityId, values] of Object.entries(block.AbilityValues || {})) {
      if (!hero.abilities.some((ability) => ability.id === abilityId)) continue;
      const ability = hero.abilities.find((entry) => entry.id === abilityId);
      for (const [key, raw] of Object.entries(flattenValues(values))) {
        if (/^affix_|^dynamic_|^Calculate/i.test(key)) continue;
        const labels = STAT_LABELS[key] || [key.replaceAll('_', ' '), key.replaceAll('_', ' ')];
        const valuesList = String(raw).split(/\s+/).map((value) => affixValue(key, value));
        result.push({
          id: `${abilityId}:${labels[0].replaceAll(' ', '-').replaceAll('.', '')}:${index++}`,
          kind: 'augment', name: `${ability.name} — ${labels[0]}`, abilityId,
          stat: labels[0], statEn: labels[1], affixId, values: valuesList, icon: ability.icon,
        });
      }
    }
  }
  return result;
}

function ability(id, name, description, modeText, values, tags = ['своя версия режима']) {
  return { id, name, kind: 'ability', icon: `assets/spells/${id}-64.webp`, description, modeText, values, notes: [], changed: true, tags };
}

const bex = {
  id: 'bex', name: 'Bex & Bogg', primaryAttribute: 'Интеллект', unlockedByDefault: true, available: true, unlockCost: 0,
  icon: 'assets/heroes/bex.webp', roles: ['Призыв', 'Контроль', 'Магический урон'],
  summary: 'Дуэт заполняет арену Cosmic Horrors, стягивает врагов щупальцами и накапливает Madness. В форме The Howling Mass герой получает барьер и может продолжать применять остальные способности.',
  stats: { 'Как открыть': 'бесплатно', 'Сила': '20 + 2,4', 'Ловкость': '18 + 2,2', 'Интеллектосновной атрибут': '26 + 3,6', 'Урон от атаки': '21–25', 'Дальность атаки': '600', 'Интервал атаки': '1,7 с', 'Скорость передвижения': '295', 'Броня': '-1' },
  abilities: [
    ability('bex_cosmic_horrors', 'Cosmic Horrors', 'Бросок снаряда наносит урон и обездвиживает задетых врагов. За каждого появляется неуправляемый Cosmic Horror: его атаки наносят магический урон и добавляют Madness. Призванные существа получают половину брони и сопротивления магии владельца.', 'В режиме перезарядка составляет 16 с, а радиус столкновения — 275.', { 'урон столкновения': '50 / 75 / 100 / 125', 'радиус столкновения': '275', 'длительность корней': '1 / 1,5 / 2 / 2,5 с', 'здоровье ужаса': '110 / 160 / 210 / 260', 'урон ужаса': '18 / 24 / 30 / 36', 'время жизни ужаса': '14 с', 'перезарядка': '16 с', 'расход маны': '90 / 110 / 130 / 150' }),
    ability('bex_eldritch_grasp', 'Eldritch Grasp', 'Щупальца вокруг выбранного союзника, постройки или врага раскрывают и замедляют противников, наносят периодический урон и затем стягивают их к центру. Слишком большое расстояние разрывает захват.', 'Целью может быть и противник: вокруг него захватываются остальные враги.', { 'урон притягивания': '60 / 90 / 120 / 150', 'урон в секунду': '10 / 15 / 20 / 25', 'длительность': '3 с', 'радиус захвата': '425 / 475 / 525 / 575', 'замедление': '25% / 30% / 35% / 40%', 'дальность разрыва': '650 / 700 / 750 / 800', 'перезарядка': '26 / 22 / 18 / 14 с', 'расход маны': '80 / 90 / 100 / 110' }),
    ability('bex_shriek', 'Shriek of Shuggoth', 'Прерываемый крик по конусу наносит урон и накапливает Madness. Герой обезоружен, но может медленно поворачиваться. Во время The Howling Mass крик действует вокруг дуэта без выбора цели.', 'Продолжительное направленное действие; во время формы меняется на круговую волну.', { 'урон в секунду': '50 / 100 / 150 / 200', 'перезарядка': '21 / 18 / 15 / 12 с', 'расход маны': '100 / 110 / 120 / 130' }),
    ability('bex_tendril', 'Tendril from Beyond', 'Призывает огромное неуправляемое щупальце, которое бьет по линии, наносит урон, применяет Madness и ненадолго замедляет врагов.', 'Открывается после покупки Aghanim\'s Scepter.', { 'урон': '350', 'дальность атаки': '800', 'интервал атаки': '1,5 с', 'перезарядка': '35 с', 'расход маны': '100' }, ['Aghanim\'s Scepter', 'своя версия режима']),
    ability('bex_howling_mass', 'The Howling Mass', 'Дуэт превращается в катящееся существо: проходит сквозь препятствия, получает барьер от любого урона, сопротивление замедлениям и наносит урон рядом с собой. Другие способности и Engorge остаются доступны.', 'Барьер поглощает урон всех типов.', { 'длительность': '12 / 13 / 14 с', 'барьер': '600 / 1200 / 1800', 'урон в секунду': '100 / 140 / 180', 'радиус урона': '250', 'Madness в секунду': '18 / 20 / 22', 'сопротивление замедлениям': '100%', 'перезарядка': '75 / 65 / 55 с', 'расход маны': '200 / 275 / 350' }),
    ability('bex_madness', 'Mouth of Madness', 'Атаки и способности добавляют Madness. Цель со 100 зарядами вынуждена атаковать ближайшего союзника или саму себя. Противники, невосприимчивые к такому контролю, вместо этого получают магический урон.', 'Врожденная способность доступна с начала забега и не требует очков прокачки.', { 'максимум Madness': '100', 'урон вынужденной атаки': '35%', 'дополнительный магический урон': '20', 'урон по невосприимчивым к контролю': '100 + 20 за уровень' }, ['врожденная', 'своя версия режима']),
    ability('bex_engorge', 'Engorge', 'Поглощает находящихся рядом врагов, временно делая их неуязвимыми и обездвиженными, а затем выплевывает по конусу с уроном и Madness.', 'Дополнительное действие формы The Howling Mass, отдельно не прокачивается.', { 'урон': '150 / 225 / 300', 'радиус': '350', 'длительность поглощения': '2 с', 'перезарядка': '35 с', 'расход маны': '100' }, ['дополнительная способность']),
    ability('bex_shriek_stop', 'Stop Shriek', 'Немедленно прекращает поддержание Shriek of Shuggoth.', '', {}, ['дополнительная способность']),
  ],
  talents: [
    { level: 25, left: '−2 с перезарядки Cosmic Horrors', right: '+50 радиуса Eldritch Grasp', leftEn: '−2s Cosmic Horrors cooldown', rightEn: '+50 Eldritch Grasp radius' },
    { level: 20, left: '+175 здоровья Cosmic Horrors', right: '−15 с перезарядки The Howling Mass', leftEn: '+175 Cosmic Horror health', rightEn: '−15s The Howling Mass cooldown' },
    { level: 15, left: '−0,2% сопротивления магии за заряд Madness', right: '+350 барьера Engorge за героя', leftEn: '−0.2% magic resistance per Madness stack', rightEn: '+350 Engorge barrier per hero' },
    { level: 10, left: '+100 скорости передвижения и атаки Cosmic Horrors', right: '+1 с действия Madness', leftEn: '+100 Cosmic Horror movement and attack speed', rightEn: '+1s Madness duration' },
  ], augments: [], itemPool: [], relicPool: [], mainSouvenirIds: [], flexSouvenirIds: [], souvenirPool: [],
  baseBuild: { id: 'bex-base', name: 'Bloated Bilesac: призывная армия', summary: 'Cosmic Horrors создает источник взрывов, а Grasp удерживает врагов рядом с ними.', skillOrder: [], augmentPriority: [], itemPriority: [], situationalItems: [], relicPriority: [], recommendedSouvenirs: [], cogUpgrades: [], notes: '' },
  buildOverrides: {}, sourceUrl: 'https://www.dota2.com/cosmicchaos',
};

const dawnbreaker = {
  id: 'dawnbreaker', name: 'Dawnbreaker', primaryAttribute: 'Сила', unlockedByDefault: false, available: true, unlockCost: 100,
  icon: 'assets/heroes/dawnbreaker.webp', roles: ['Передняя линия', 'Урон по площади', 'Лечение'],
  summary: 'Dawnbreaker совмещает физические атаки с лечением от Luminosity. Потеря здоровья усиливает ее базовый урон, а Solar Guardian позволяет поддержать союзника и присоединиться к бою издалека.',
  stats: { 'Как открыть': '100 шестеренок', 'Силаосновной атрибут': '25 + 3,4', 'Ловкость': '14 + 1,7', 'Интеллект': '20 + 2', 'Урон от атаки': '30–34', 'Дальность атаки': '150', 'Интервал атаки': '1,7 с', 'Скорость передвижения': '300', 'Броня': '2' },
  abilities: [
    ability('dawnbreaker_fire_wreath', 'Starbreaker', 'Три взмаха молотом наносят врагам урон атаки и дополнительный урон. Последний удар по площади перед героем также оглушает.', 'Перезарядка и расход маны изменены для режима.', { 'урон взмаха': '20 / 35 / 50 / 65', 'урон финального удара': '20 / 35 / 50 / 65', 'радиус': '300', 'оглушение финальным ударом': '0,6 / 0,8 / 1 / 1,2 с', 'перезарядка': '18 / 16 / 14 / 12 с', 'расход маны': '110' }),
    ability('dawnbreaker_celestial_hammer', 'Celestial Hammer', 'Молот пролетает сквозь врагов, останавливается и возвращается, оставляя замедляющий огненный след. Converge перемещает героя навстречу молоту.', 'Можно досрочно начать возврат молота и сближение.', { 'урон молота': '50 / 80 / 110 / 140', 'урон следа в секунду': '20 / 30 / 40 / 50', 'дальность броска': '700 / 900 / 1100 / 1300', 'радиус следа': '200', 'перезарядка': '18 / 16 / 14 / 12 с', 'расход маны': '100 / 110 / 120 / 130' }),
    ability('dawnbreaker_luminosity_dc', 'Luminosity', 'Каждая третья атака становится критической и лечит героя и союзников рядом частью нанесенного урона. Обычные существа дают меньше лечения, союзники получают половину.', 'В режиме заряжается после трех атак и не имеет собственной перезарядки.', { 'атак для заряда': '3', 'критический урон': '125% / 150% / 175% / 200%', 'лечение по капитанам': '18% / 20% / 23% / 25%', 'лечение по обычным существам': '9% / 10% / 12% / 13%', 'радиус лечения': '650', 'лечение союзников': '50%' }),
    ability('dawnbreaker_converge', 'Converge', 'Возвращает молот и тянет Dawnbreaker к нему, пока они не встретятся.', 'Дополнительное действие Celestial Hammer, отдельно не прокачивается.', {}, ['дополнительная способность']),
    ability('dawnbreaker_break_of_dawn_dc', 'Break of Dawn', 'За каждые 3% потерянного максимального здоровья появляется заряд, повышающий базовый урон. Через 3 секунды без получения урона заряды постепенно исчезают.', 'Врожденная способность доступна с первого уровня; Aghanim\'s Scepter добавляет равное усиление лечения.', { 'здоровья за заряд': '3%', 'максимум зарядов': '20', 'базовый урон за заряд': '0,5% + 0,05% за уровень', 'задержка исчезновения': '3 с', 'интервал исчезновения': '0,75 с' }, ['врожденная', 'своя версия режима']),
    ability('dawnbreaker_solar_guardian', 'Solar Guardian', 'Создает рядом с выбранным союзником импульсы урона и лечения, после чего герой прилетает в эту область, наносит дополнительный урон и оглушает врагов.', 'После начала поддержания способность нельзя отменить.', { 'перезарядка': '60 / 50 / 40 с', 'расход маны': '150 / 200 / 250', 'дальность от союзника': '350', 'лечение импульсом': '45 / 70 / 95', 'урон импульсом': '30 / 50 / 70', 'урон при приземлении': '130 / 160 / 190', 'оглушение при приземлении': '1,2 / 1,4 / 1,6 с', 'радиус': '500' }),
  ],
  talents: [
    { level: 25, left: '+20% критического урона Luminosity', right: 'Celestial Hammer действует на союзников', leftEn: '+20% Luminosity critical damage', rightEn: 'Celestial Hammer targets allies' },
    { level: 20, left: '+40% урона Celestial Hammer', right: '−20 с перезарядки Solar Guardian', leftEn: '+40% Celestial Hammer damage', rightEn: '−20s Solar Guardian cooldown' },
    { level: 15, left: '+150 радиуса Solar Guardian', right: '−1 атака для заряда Luminosity', leftEn: '+150 Solar Guardian radius', rightEn: '−1 attack required for Luminosity' },
    { level: 10, left: '−4 с перезарядки Starbreaker', right: '+80% дальности Celestial Hammer', leftEn: '−4s Starbreaker cooldown', rightEn: '+80% Celestial Hammer cast range' },
  ], augments: [], itemPool: [], relicPool: [], mainSouvenirIds: [], flexSouvenirIds: [], souvenirPool: [],
  baseBuild: { id: 'dawnbreaker-base', name: 'Gleaming Hammer: зоны лечения', summary: 'Оставленный молот создает длительную область импульсов Solar Guardian.', skillOrder: [], augmentPriority: [], itemPriority: [], situationalItems: [], relicPriority: [], recommendedSouvenirs: [], cogUpgrades: [], notes: '' },
  buildOverrides: {}, sourceUrl: 'https://www.dota2.com/cosmicchaos',
};

for (const hero of [bex, dawnbreaker]) {
  const profile = profiles.find((entry) => entry.id === hero.id);
  if (!profile) throw new Error(`Нет профиля ${hero.id}`);
  hero.mainSouvenirIds = pool(profile.mainSouvenirIds);
  hero.flexSouvenirIds = pool(profile.flexSouvenirIds);
  hero.souvenirPool = [...hero.mainSouvenirIds, ...hero.flexSouvenirIds];
  hero.augments = heroAugments(hero);
  const existingIndex = data.heroes.findIndex((entry) => entry.id === hero.id);
  if (existingIndex >= 0) data.heroes[existingIndex] = hero;
  else data.heroes.push(hero);
}

const newRelics = [
  {
    id: 'apex', name: 'Apex', texture: 'apex', cost: 7800,
    description: 'Дает +75 основного атрибута; универсальные герои получают +40 ко всем атрибутам. Активация меняет дополнительный атрибут Vambrace: сила дает +175 здоровья и +3 восстановления здоровья, ловкость — +6 брони и +20 скорости атаки, интеллект — +10% максимальной маны и +3 восстановления маны.',
    stats: ['+15 выбранного атрибута', '+10 двух остальных атрибутов', '+75 основного атрибута или +40 всех атрибутов'],
    recipe: 'Vambrace (2000) + Reaver / Mystic Staff / Eaglesong (2800) + рецепт (3000) = 7800 золота',
  },
  {
    id: 'arcanists-armor', name: "Arcanist's Armor", texture: 'force_field', cost: 8250,
    description: 'На 8 с создает союзникам в радиусе 1200 барьер на 425 чистого урона и возвращает атакующим 25% полученного ими урона. Аура дает +5 брони и +10% сопротивления магии. Полученный урон расходует до 3 зарядов Consecrated, каждый поглощает 120 урона на 5 с; заряды восстанавливаются по одному каждые 4 с без урона.',
    stats: ['+250 здоровья', '+5 всех атрибутов', '+5 брони', '+15 восстановления здоровья', '+30% сопротивления магии'],
    recipe: 'Consecrated Wraps (2600) + Pipe of Insight (3725) + Buckler (425) + рецепт (1500) = 8250 золота',
  },
  {
    id: 'vindicators-axe', name: "Vindicator's Axe", texture: 'vindicators_axe', cost: 6250,
    description: 'Berserk на 6 с дает +100 скорости атаки, +6% / +12% скорости передвижения и +15% / +30% сопротивления замедлениям для дальнего / ближнего боя, но накладывает безмолвие. Оно включает +30 урона от Vengeance; во время оглушения предмет дает +20 брони.',
    stats: ['+60 урона атаки', '+30 скорости атаки', '+20 ловкости', '+9% скорости передвижения', '+22% вампиризма'],
    recipe: 'Mask of Madness + Demon Edge + Yasha + рецепт (250) = 6250 золота',
  },
  {
    id: 'vermillion-robe', name: 'Vermillion Robe', texture: 'vermillion_robe', cost: 9425,
    description: 'True Flame на 7 с дает союзникам в радиусе 1200 гарантированный блок 70 + 2% максимального здоровья владельца от атак и наносит рядом 200 + 10% его максимального здоровья магического урона. Пассивно жжет врагов на 75 урона в секунду, блокирует атаки с шансом 60% и дает союзникам +2 брони.',
    stats: ['+300 здоровья', '+10 восстановления здоровья', '+6 брони', '+60 урона атаки', '+25% уклонения'],
    recipe: 'Radiance (4700) + Crimson Guard (3725) + рецепт (1000) = 9425 золота',
  },
];
for (const relic of newRelics) {
  const block = parseKV(await readFile(`${addon}/scripts/npc/npc_items_custom.txt`, 'utf8')).DOTAAbilities[`item_dc_${relic.id.replaceAll('-', '_')}`];
  const raw = englishTokens[`DOTA_Tooltip_ability_item_dc_${relic.id.replaceAll('-', '_')}_Description`] || '';
  const analysis = raw.replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/nn/g, '\n').replace(/%([a-zA-Z0-9_]+)%/g, (_, key) => flattenValues(block.AbilityValues)[key] ?? key).replace(/%%/g, '%');
  const item = { id: relic.id, name: relic.name, kind: 'relic', icon: `assets/items/${relic.id}-88.webp`, description: relic.description, cost: relic.cost, officialCost: relic.cost, stats: relic.stats, recipe: relic.recipe, analysisText: `${relic.name}\n${analysis}`, texture: relic.texture };
  const index = data.items.findIndex((entry) => entry.id === relic.id);
  if (index >= 0) data.items[index] = item;
  else data.items.push(item);
}

for (const hero of data.heroes) {
  hero.available = true;
  const sourceId = heroAliases[hero.id] || hero.id.replaceAll('-', '_');
  const ordinaryPool = shopItems.filter((item) => item.heroPools?.includes(sourceId)).map((item) => itemAliases[item.slug] || item.slug).filter((id) => itemIds.has(id) || newRelics.some((item) => item.id === id));
  if (ordinaryPool.length) hero.itemPool = [...new Set(ordinaryPool)];
  const relicPool = antiques.filter((item) => item.countsForCollection !== false && item.directHeroPool?.includes(sourceId)).map((item) => antiqueAliases[item.slug] || item.slug).filter((id) => data.items.some((item) => item.id === id));
  if (relicPool.length) hero.relicPool = [...new Set(relicPool)];
  if (hero.stats['Как открыть']) hero.stats['Как открыть'] = hero.unlockedByDefault ? 'бесплатно' : '100 шестеренок';
}
for (const item of data.items) itemIds.add(item.id);
for (const hero of data.heroes) {
  for (const id of [...hero.itemPool, ...hero.relicPool]) if (!itemIds.has(id)) throw new Error(`${hero.id}: нет предмета ${id}`);
}
data.mode.sourceUpdatedAt = '2026-12-10';
data.mode.poolsUpdatedAt = '2026-12-10';
await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Героев: ${data.heroes.length}; доступных: ${data.heroes.filter((hero) => hero.available).length}; предметов: ${data.items.length}; сувениров: ${data.souvenirs.length}.`);
for (const hero of [bex, dawnbreaker]) console.log(`${hero.name}: ${hero.mainSouvenirIds.length} Main, ${hero.flexSouvenirIds.length} Flex, ${hero.augments.length} характеристик примочек, ${hero.itemPool.length} предметов, ${hero.relicPool.length} реликвий.`);
