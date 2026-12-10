import { readFile, writeFile } from 'node:fs/promises';

const path = 'public/data/game.json';
const data = JSON.parse(await readFile(path, 'utf8'));
const UTILITY = new Set(['End Sharpshooter', 'Stop Freezing Field', 'Focus Fire Cancel', 'Release Illuminate', 'Return', 'Return Chakram', 'Cancel', 'Detonate Tazer', 'Detonate M.A.D.', 'Throw', 'Spit Out', 'Converge', 'Stop Shriek', 'Engorge']);
const AGHANIM = {
  'bex:Tendril from Beyond': 'ultimate-scepter',
  'arc-warden:Spark Wraith': 'ultimate-scepter',
  'axe:Counter Helix': 'ultimate-scepter',
  'dark-seer:Surge': 'aghanims-shard',
  'dark-seer:Normal Punch': 'ultimate-scepter',
  'gyrocopter:Side Gunner': 'ultimate-scepter',
  'hoodwink:Decoy': 'ultimate-scepter',
  "hoodwink:Hunter's Boomerang": 'aghanims-shard',
  'invoker:E.M.P.': 'aghanims-shard',
  'keeper-of-the-light:Will-O-Wisp': 'ultimate-scepter',
  'kunkka:Tidal Wave': 'aghanims-shard',
  'kunkka:Ghostship': 'ultimate-scepter',
  'legion-commander:Overwhelming Odds': 'aghanims-shard',
  'legion-commander:Press The Attack': 'ultimate-scepter',
  'lina:Flame Cloak': 'ultimate-scepter',
  'mars:Spear of Mars': 'aghanims-shard',
  'mars:Arena Of Blood': 'ultimate-scepter',
  'muerta:Dead Shot': 'ultimate-scepter',
  'muerta:Spectral Blast': 'aghanims-shard',
  'oracle:Rain of Destiny': 'aghanims-shard',
  'sniper:Concussive Grenade': 'aghanims-shard',
  'spirit-breaker:Bulldoze': 'aghanims-shard',
  'timbersaw:Flamethrower': 'aghanims-shard',
};
const RULES = {
  physical: /урон атаки|урон от атаки|обычн\w* атак|атак|критическ|прорубающ|autoattack|attack damage|attack/gi,
  spells: /заклинан|магическ|интеллект|чистый урон|spell damage|magical|magic|intelligence/gi,
  speed: /скорост\w* атак|быстры\w* атак|attack speed|faster attacks|attacks per second/gi,
  cooldown: /перезаряд|кулдаун|cooldown/gi,
  survival: /здоров|брон|неуязв|барьер|сопротивлен|health|armor|barrier|magic resistance|damage reduction/gi,
  mana: /мана|маны|ману|mana/gi,
  summon: /призв|зомби|скелет|иллюз|вард|турел|дух|голем|медвеж|summon|illusion|ward|turret|golem/gi,
  heal: /леч|вампир|восстановлен|heal|lifesteal|regen/gi,
  mobility: /передвижен|перемещ|телепорт|моноцикл|movement speed|teleport|blink|phase/gi,
  gold: /золот|лавк|переброс|gold|shop|reroll/gi,
  control: /оглуш|сеть|провок|замедл|обезоруж|камень|stun|slow|root|disarm|hex/gi,
  range: /дальност|радиус|range|radius|aoe|area/gi,
};
const LABELS = {
  physical: 'урон атаки', spells: 'сила заклинаний', speed: 'скорость атаки',
  cooldown: 'частые перезарядки', survival: 'выживание', mana: 'запас маны',
  summon: 'призыв и независимый урон', heal: 'восстановление', mobility: 'мобильность',
  gold: 'экономика', control: 'контроль', range: 'дальность и площадь',
};
const SPECIAL_SYNERGIES = {
  'training-scope': ['ultimate-scepter', 'octarine-core'],
  'arctic-coat': ['black-king-bar', 'octarine-core'],
  'red-mist-war-drum': ['radiance', 'shivas-guard'],
  'seed-repeater': ['hydras-breath', 'greater-crit'],
  'conifer-caltrops': ['octarine-core', 'hydras-breath'],
  'squirrel-scope': ['octarine-core', 'ultimate-scepter'],
  'blade-dance': ['greater-crit', 'butterfly'],
  'bandits-net': ['octarine-core', 'gungir'],
  'bloated-bilesac': ['octarine-core', 'crellas-crozier'],
  'curse-whistle': ['octarine-core', 'crellas-crozier'],
  'engorgers-orb': ['octarine-core', 'black-king-bar'],
  'fertile-wraps': ['octarine-core', 'crellas-crozier'],
  'gleaming-hammer': ['octarine-core', 'ultimate-scepter'],
  'pulsar-explosion': ['octarine-core', 'ultimate-scepter'],
  'solar-battery': ['satanic', 'greater-crit'],
  'sunward-armor': ['radiance', 'crimson-guard'],
};
const SPECIAL_RELICS = {
  'bloated-bilesac': ['timeless-relic', 'spell-prism'],
  'curse-whistle': ['arcanists-armor', 'timeless-relic'],
  'engorgers-orb': ['timeless-relic', 'spell-prism'],
  'fertile-wraps': ['timeless-relic', 'spell-prism'],
  'gleaming-hammer': ['timeless-relic', 'arcanists-armor'],
  'pulsar-explosion': ['timeless-relic', 'arcanists-armor'],
  'solar-battery': ['vindicators-axe', 'paladin-sword'],
  'sunward-armor': ['vermillion-robe', 'paladin-sword'],
};
const SOUVENIR_FOCUS = {
  'bloated-bilesac': ['bex_cosmic_horrors'],
  'curse-whistle': ['bex_shriek'],
  'engorgers-orb': ['bex_howling_mass', 'bex_engorge'],
  'fertile-wraps': ['bex_eldritch_grasp', 'bex_cosmic_horrors'],
  'gleaming-hammer': ['dawnbreaker_celestial_hammer', 'dawnbreaker_solar_guardian'],
  'pulsar-explosion': ['dawnbreaker_solar_guardian', 'dawnbreaker_celestial_hammer', 'dawnbreaker_break_of_dawn_dc'],
  'solar-battery': ['dawnbreaker_luminosity_dc'],
  'sunward-armor': ['dawnbreaker_fire_wreath', 'dawnbreaker_luminosity_dc'],
};
const EXCLUSIVE_HINTS = {
  'bloated-bilesac': 'Бросайте Cosmic Horrors в плотную группу и удерживайте врагов рядом с призванными существами: каждый погибший Horror создает дополнительный взрыв.',
  'curse-whistle': 'Направляйте Shriek одновременно на врагов и союзников. В The Howling Mass круговой крик проще совместить с боем всей группы.',
  'engorgers-orb': 'Добивайте врагов в радиусе 600 во время формы: это увеличивает площадь и продлевает ее, но бонус длительности ограничен 200% базового значения.',
  'fertile-wraps': 'Сначала захватывайте группу Eldritch Grasp, затем добивайте ее Cosmic Horrors и другими способностями, чтобы получить больше бесплатных существ.',
  'gleaming-hammer': 'Оставляйте молот в основной зоне боя до 10 с и не отзывайте его Converge без необходимости: союзники должны оставаться в радиусе импульсов.',
  'pulsar-explosion': 'Приземляйтесь Solar Guardian в плотную волну, чтобы восемь молотов прошли через максимум целей, а заряды Break of Dawn сохранились на 8 с.',
  'solar-battery': 'Перед активацией займите безопасную позицию для непрерывных атак на все 5 с. Перемещение без ударов напрямую теряет урон и лечение ветки.',
  'sunward-armor': 'Играйте на передней линии, чтобы контратаки срабатывали чаще, но не променивайте лишнюю жизнь на дополнительный взмах Starbreaker.',
};
const clean = (value = '') => value.replace(/\s+/g, ' ').trim();
const firstSentence = (value = '') => clean(value).split(/(?<=[.!?])\s/)[0];
const isInnate = (ability) => ability.tags.some((tag) => tag.toLowerCase().includes('врожд'));
const levelable = (hero) => hero.abilities.filter((ability) => !isInnate(ability) && !UTILITY.has(ability.name));

function analyze(text = '') {
  const scores = Object.fromEntries(Object.keys(RULES).map((key) => [key, 0]));
  for (const [key, pattern] of Object.entries(RULES)) {
    const matches = text.match(pattern);
    if (matches) scores[key] = Math.min(4, matches.length);
  }
  return scores;
}

function combine(...sources) {
  const result = Object.fromEntries(Object.keys(RULES).map((key) => [key, 0]));
  for (const [scores, multiplier] of sources) {
    for (const key of Object.keys(RULES)) result[key] += scores[key] * multiplier;
  }
  return result;
}

function scoreText(text, weights) {
  const scores = analyze(text);
  return Object.entries(scores).reduce((sum, [key, value]) => sum + value * (weights[key] || 0), 0);
}

function heroWeights(hero) {
  const base = analyze(`${hero.baseBuild.summary} ${hero.summary}`);
  if (hero.primaryAttribute === 'Ловкость') base.physical += 2;
  if (hero.primaryAttribute === 'Интеллект') base.spells += 2;
  if (hero.primaryAttribute === 'Сила') base.survival += 1.5;
  if (hero.primaryAttribute === 'Универсальный') {
    base.physical += 0.75;
    base.spells += 0.75;
  }
  base.survival += 0.75;
  return base;
}

function dominant(weights, count = 3) {
  return Object.entries(weights).sort((a, b) => b[1] - a[1]).filter((entry) => entry[1] > 0).slice(0, count);
}

function focusAbilities(hero, souvenir) {
  const forced = SOUVENIR_FOCUS[souvenir.id];
  if (forced) return forced.map((id) => hero.abilities.find((ability) => ability.id === id)).filter(Boolean);
  const text = `${souvenir.description} ${souvenir.analysisText || ''}`.toLowerCase();
  return hero.abilities.filter((ability) => text.includes(ability.name.toLowerCase()));
}

function itemCost(item, base) {
  const fromNote = base?.purchaseNote.match(/[\d\s]+/)?.[0]?.replace(/\s/g, '');
  return Number(fromNote) || item.officialCost || item.cost || 0;
}

function requiredUpgrade(hero, ability) {
  const mapped = AGHANIM[`${hero.id}:${ability.name}`];
  if (mapped) return mapped;
  const tags = ability.tags.join(' ').toLowerCase();
  if (tags.includes("aganim") || tags.includes('aghanim')) {
    if (tags.includes('scepter') || tags.includes('sceptre')) return 'ultimate-scepter';
    if (tags.includes('shard')) return 'aghanims-shard';
  }
  return null;
}

function itemReason(item, weights, focus) {
  const tags = dominant(weights, 2).map(([key]) => LABELS[key].toLowerCase());
  if (focus.length) return `Усиливает ${focus.map((ability) => ability.name).join(', ')} и одновременно поддерживает ${tags.join(' и ')}.`;
  return `Подходит ветке через ${tags.join(' и ')}. Эффект предмета используется прямо по его игровому описанию.`;
}

function baseItemMap(hero) {
  return new Map(hero.baseBuild.itemPriority.map((priority) => [priority.itemId, priority]));
}

function chooseItems(hero, weights, focus, souvenir) {
  const allowed = new Set(hero.itemPool);
  const baseMap = baseItemMap(hero);
  return data.items.filter((item) => allowed.has(item.id)).map((item) => {
    const base = baseMap.get(item.id);
    const baseScore = base?.tier === 'Главное' ? 10 : base?.tier === 'Полезно' ? 5 : base ? 1 : 0;
    const avoid = base?.tier === 'Мимо' ? -100 : 0;
    const mechanics = `${item.name}\n${item.description}\n${item.stats.join('\n')}\n${item.analysisText || ''}`;
    const direct = focus.some((ability) => mechanics.toLowerCase().includes(ability.name.toLowerCase())) ? 24 : 0;
    const required = focus.map((ability) => requiredUpgrade(hero, ability)).includes(item.id) ? 14 : 0;
    const special = SPECIAL_SYNERGIES[souvenir.id]?.includes(item.id) ? 160 : 0;
    return { item, base, score: baseScore + avoid + direct + required + special + scoreText(mechanics, weights) * 2 };
  }).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, 6).map((entry, index) => {
    const cost = itemCost(entry.item, entry.base);
    return {
      itemId: entry.item.id,
      tier: index < 2 ? 'Главное' : 'Полезно',
      reason: entry.base?.reason || itemReason(entry.item, weights, focus),
      purchaseNote: entry.base?.purchaseNote || (cost ? `${cost} золота` : 'Предмет из пула героя'),
      stage: cost && cost <= 2000 ? 'start' : cost >= 5500 ? 'late' : 'mid',
    };
  });
}

function chooseRelics(hero, weights, focus, souvenir) {
  const baseMap = new Map(hero.baseBuild.relicPriority.map((priority) => [priority.itemId, priority]));
  return hero.relicPool.map((id) => data.items.find((item) => item.id === id)).filter(Boolean).map((item) => {
    const base = baseMap.get(item.id);
    const mechanics = `${item.name}\n${item.description}\n${item.stats.join('\n')}\n${item.analysisText || ''}`;
    const direct = focus.some((ability) => mechanics.toLowerCase().includes(ability.name.toLowerCase())) ? 20 : 0;
    const special = SPECIAL_RELICS[souvenir.id]?.includes(item.id) ? 140 : 0;
    return { item, base, score: (base ? 7 : 0) + direct + special + scoreText(mechanics, weights) * 2 };
  }).sort((a, b) => b.score - a.score).slice(0, 3).map((entry) => ({
    itemId: entry.item.id,
    reason: entry.base?.reason || itemReason(entry.item, weights, focus),
  }));
}

function chooseAugments(hero, weights, focus, itemPriority) {
  const purchased = new Set(itemPriority.map((priority) => priority.itemId));
  const focusIds = new Set(focus.map((ability) => ability.id));
  const baseMap = new Map(hero.baseBuild.augmentPriority.map((priority) => [priority.augmentId, priority]));
  return hero.augments.map((augment) => {
    const ability = hero.abilities.find((entry) => entry.id === augment.abilityId);
    const base = baseMap.get(augment.id);
    const direct = focusIds.has(augment.abilityId) ? 14 : 0;
    const required = requiredUpgrade(hero, ability);
    return { augment, base, required, score: (base ? 8 : 0) + direct + scoreText(`${augment.stat} ${ability.description} ${ability.modeText}`, weights) };
  }).filter((entry) => !entry.required || purchased.has(entry.required)).sort((a, b) => b.score - a.score).slice(0, 4).map((entry) => ({
    augmentId: entry.augment.id,
    reason: entry.base?.reason || `Приоритет для ветки: ${dominant(weights, 2).map(([key]) => LABELS[key].toLowerCase()).join(' и ')}.`,
  }));
}

function chooseNextSouvenirs(hero, current, weights, focus) {
  const focusIds = new Set(focus.map((ability) => ability.id));
  const recommended = new Set(hero.baseBuild.recommendedSouvenirs);
  return hero.souvenirPool.filter((id) => id !== current.id).map((id) => data.souvenirs.find((entry) => entry.id === id)).filter(Boolean).map((souvenir) => {
    const directAbilities = focusAbilities(hero, souvenir);
    const direct = directAbilities.some((ability) => focusIds.has(ability.id)) ? 18 : 0;
    return { souvenir, score: (recommended.has(souvenir.id) ? 7 : 0) + direct + scoreText(`${souvenir.description} ${souvenir.analysisText || ''}`, weights) * 2 };
  }).sort((a, b) => b.score - a.score).slice(0, 3).map((entry) => entry.souvenir.id);
}

function fallbackSkills(hero, weights, focus) {
  const focusIds = new Set(focus.map((ability) => ability.id));
  return levelable(hero).map((ability) => ({
    ability,
    score: (focusIds.has(ability.id) ? 15 : 0) + scoreText(`${ability.description} ${ability.modeText}`, weights),
  })).sort((a, b) => b.score - a.score).slice(0, 4).map((entry) => ({
    abilityId: entry.ability.id,
    description: firstSentence(entry.ability.description || entry.ability.modeText),
  }));
}

function fallbackCogs(weights) {
  const primary = dominant(weights, 1)[0]?.[0];
  const branch = primary === 'spells' || primary === 'cooldown' || primary === 'mana' ? 'Заклинания' : primary === 'survival' || primary === 'heal' ? 'Выживание' : 'Атака';
  return [
    { points: '6', gears: '150', recommendation: 'Ресурсы 4/8 — дополнительная жизнь' },
    { points: '12', gears: '372', recommendation: 'Ресурсы 4/8, Мощь 4/8' },
    { points: '20', gears: '780', recommendation: `Ресурсы 4/8, Мощь 4/8, ${branch} 5/8` },
    { points: '40', gears: '2360', recommendation: `Ресурсы 8/8, Мощь 6/8, ${branch} 6/8` },
  ];
}

let generated = 0;
for (const hero of data.heroes) {
  const baseWeights = heroWeights(hero);
  const starters = hero.mainSouvenirIds;
  hero.buildOverrides = {};
  for (const id of starters) {
    const souvenir = data.souvenirs.find((entry) => entry.id === id);
    const focus = focusAbilities(hero, souvenir);
    const weights = combine([baseWeights, 1], [analyze(`${souvenir.description} ${souvenir.analysisText || ''}`), 3]);
    const roles = dominant(weights);
    const roleText = roles.map(([key]) => LABELS[key]).join(', ');
    const focusIds = new Set(focus.map((ability) => ability.id));
    const skillOrder = hero.baseBuild.skillOrder.length
      ? [...hero.baseBuild.skillOrder].sort((a, b) => Number(focusIds.has(b.abilityId)) - Number(focusIds.has(a.abilityId)))
      : fallbackSkills(hero, weights, focus);
    const itemPriority = chooseItems(hero, weights, focus, souvenir);
    const relicPriority = chooseRelics(hero, weights, focus, souvenir);
    const augmentPriority = chooseAugments(hero, weights, focus, itemPriority);
    const recommendedSouvenirs = chooseNextSouvenirs(hero, souvenir, weights, focus);
    const situationalItems = data.items.filter((item) => hero.itemPool.includes(item.id) && !itemPriority.some((priority) => priority.itemId === item.id)).map((item) => ({
      id: item.id,
      score: scoreText(`${item.description} ${item.analysisText || ''}`, { survival: weights.survival + 3, control: weights.control + 2, mobility: weights.mobility + 1 }),
    })).sort((a, b) => b.score - a.score).slice(0, 3).map((entry) => entry.id);
    const focusText = focus.length ? `Прямые связи: ${focus.map((ability) => ability.name).join(', ')}.` : 'Прямой привязки к одной способности нет, поэтому ветка строится вокруг эффекта сувенира.';
    const firstItems = itemPriority.slice(0, 2).map((priority) => data.items.find((item) => item.id === priority.itemId)?.name).filter(Boolean);
    const skillNames = skillOrder.slice(0, 2).map((step) => hero.abilities.find((ability) => ability.id === step.abilityId)?.name).filter(Boolean);
    hero.buildOverrides[id] = {
      name: `${souvenir.name}: ${roleText}`,
      summary: `Ветка через ${roleText.toLowerCase()}. ${focusText} Все покупки ограничены фактическим пулом ${hero.name}.`,
      skillOrder,
      focusAbilityIds: focus.map((ability) => ability.id),
      quality: 'analysis',
      augmentPriority,
      itemPriority,
      relicPriority,
      situationalItems,
      recommendedSouvenirs,
      cogUpgrades: hero.baseBuild.cogUpgrades.length ? hero.baseBuild.cogUpgrades : fallbackCogs(weights),
      notes: `Сначала развивайте ${souvenir.name} его собственными примочками. Дальше берите усиления в порядке списка: ${roleText.toLowerCase()}.`,
      gameplay: [
        `В «Парадной» берите ${souvenir.name}. ${firstSentence(souvenir.description)}`,
        skillNames.length ? `Начните с ${skillNames.join(' и ')}. Это базовый порядок для текущей ветки; врожденные способности не требуют очков.` : 'Способности выбирайте по текущей ветке, не тратя очки на врожденные навыки.',
        firstItems.length ? `В первых лавках собирайте компоненты для ${firstItems.join(' и ')}. Не ждите полный рецепт одним посещением.` : 'В первых лавках покупайте компоненты основных предметов, чтобы не задерживать рецепты.',
        EXCLUSIVE_HINTS[souvenir.id] || `В бою поддерживайте направление: ${roleText.toLowerCase()}. Следующие сувениры подбираются под ту же механику, а не случайно.`,
      ],
    };
    generated += 1;
  }
}

for (const hero of data.heroes) {
  const first = hero.buildOverrides[hero.mainSouvenirIds[0]];
  if (!first) continue;
  for (const field of ['skillOrder', 'augmentPriority', 'itemPriority', 'situationalItems', 'relicPriority', 'recommendedSouvenirs', 'cogUpgrades']) {
    if (!hero.baseBuild[field]?.length) hero.baseBuild[field] = structuredClone(first[field] || []);
  }
}
await writeFile(path, `${JSON.stringify(data, null, 2).replaceAll('Ё', 'Е').replaceAll('ё', 'е')}\n`);
console.log(`Создано ${generated} отдельных стартовых веток.`);
